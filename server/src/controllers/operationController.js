import db from '../config/database.js';
import { generateReference } from '../utils/helpers.js';
import { OPERATION_STATUS } from '../utils/constants.js';
import { asyncHandler } from '../utils/asyncHandler.js';


/**
Helper function to get operation details with products
*/
const getOperationDetails = (operationId) => {
    const opStmt = db.prepare('SELECT * FROM operations WHERE id = ?');
    const operation = opStmt.get(operationId);
    if (!operation) return null;
    const linesStmt = db.prepare(`SELECT ol.*, p.name as product_name, p.sku FROM operation_lines ol JOIN products p ON ol.product_id = p.id WHERE ol.operation_id = ?`);
    const lines = linesStmt.all(operationId);
    return { ...operation, products: lines };
};


/**
Helper function to upsert stock
*/
const upsertStock = (productId, locationId, quantityChange, isAdjustment = false) => {
    const checkStmt = db.prepare('SELECT * FROM stock WHERE product_id = ? AND location_id = ?');
    const existing = checkStmt.get(productId, locationId);
    if (existing) {
        const newQuantity = isAdjustment
            ? existing.quantity_on_hand + quantityChange
            : existing.quantity_on_hand + quantityChange;
        const updateStmt = db.prepare(`UPDATE stock SET quantity_on_hand = ?, quantity_available = ?, updated_at = CURRENT_TIME WHERE id = ?`);

        updateStmt.run(newQuantity, newQuantity, existing.id);
    } else {
        const insertStmt = db.prepare('INSERT INTO stock (product_id, location_id, quantity_on_hand, quantity_available) VALUES(?, ?, ?, ?)');
        insertStmt.run(productId, locationId, Math.max(0, quantityChange), Math.max(0, quantityChange));
    }
};


/**
Helper function to get location name
*/
const getLocationName = (locationId) => {
    const stmt = db.prepare('SELECT name FROM locations WHERE id = ?');
    const location = stmt.get(locationId);
    return location?.name || 'Unknown';
};
/**
Helper function to log move history
*/
const logMoveHistory = (data) => {
    const stmt = db.prepare('INSERT INTO move_history(reference, contact, from_location, to_location, product_id, product_name, quantity, status, operation_type) VALUES(?, ?, ?, ?, ?, ?, ?, ?, ?)');

    stmt.run(
        data.reference,
        data.contact,
        data.from_location,
        data.to_location,
        data.product_id,
        data.product_name,
        data.quantity,
        data.status,
        data.operation_type
    );
};


/**
Helper function to execute stock movement
*/
const executeStockMovement = (operation, line) => {
    const locationId = operation.to_location_id || 1;
    if (operation.type === 'receipt') {
        upsertStock(line.product_id, locationId, line.quantity);
        logMoveHistory({
            reference: operation.reference,
            contact: operation.contact,
            from_location: 'Vendor',
            to_location: getLocationName(locationId),
            product_id: line.product_id,
            product_name: line.product_name,
            quantity: line.quantity,
            status: 'done',
            operation_type: 'receipt',
        });
    } else if (operation.type === 'delivery') {
        const fromLocationId = operation.from_location_id || 1;
        upsertStock(line.product_id, fromLocationId, -line.quantity);
        logMoveHistory({
            reference: operation.reference,
            contact: operation.contact,
            from_location: getLocationName(fromLocationId),
            to_location: 'Customer',
            product_id: line.product_id,
            product_name: line.product_name,
            quantity: line.quantity,
            status: 'done',
            operation_type: 'delivery',
        });
    } else if (operation.type === 'transfer') {
        upsertStock(line.product_id, operation.from_location_id, -line.quantity);
        upsertStock(line.product_id, operation.to_location_id, line.quantity);
        logMoveHistory({
            reference: operation.reference,
            contact: operation.contact,
            from_location: getLocationName(operation.from_location_id),
            to_location: getLocationName(operation.to_location_id),
            product_id: line.product_id,
            product_name: line.product_name,
            quantity: line.quantity,
            status: 'done',
            operation_type: 'transfer',
        });
    } else if (operation.type === 'adjustment') {
        const stockStmt = db.prepare('SELECT quantity_on_hand FROM stock WHERE product_id = ? AND location_id = ?');
        const currentStock = stockStmt.get(line.product_id, locationId);
        const diff = line.quantity - (currentStock?.quantity_on_hand || 0);
        upsertStock(line.product_id, locationId, diff, true);
        logMoveHistory({
            reference: operation.reference,
            contact: operation.contact,
            from_location: getLocationName(locationId),
            to_location: getLocationName(locationId),
            product_id: line.product_id,
            product_name: line.product_name,
            quantity: diff,
            status: 'done',
            operation_type: 'adjustment',
        });
    }
};


/**
@route POST /api/operations
@desc Create operation (receipt, delivery, transfer, adjustment)
@access Private
*/
export const createOperation = asyncHandler(async (req, res) => {
    const {
        type,
        products,
        from_location_id,
        to_location_id,
        contact,
        responsible,
        schedule_date
    } = req.body;
    // Generate reference
    const reference = generateReference(type);
    // Create operation
    const opStmt = db.prepare('INSERT INTO operations(reference, type, status, from_location_id, to_location_id, contact, responsible, schedule_date) VALUES(?, ?, ?, ?, ?, ?, ?, ?)');
const result = opStmt.run(
    reference,
    type,
    OPERATION_STATUS.DRAFT,
    from_location_id || null,
    to_location_id || null,
    contact || null,
    responsible || null,
    schedule_date || null
);
const operationId = result.lastInsertRowid;
// Add operation lines
const lineStmt = db.prepare('INSERT INTO operation_lines(operation_id, product_id, quantity) VALUES(?, ?, ?)');
for (const product of products) {
    lineStmt.run(operationId, product.product_id, product.quantity);
}
const operation = getOperationDetails(operationId);
res.status(201).json({
    success: true,
    message: 'Operation created successfully',
    data: operation,
});
});


/**
@route GET /api/operations
@desc Get all operations with filters
@access Private
*/
export const getOperations = asyncHandler(async (req, res) => {
    const { type, status, search, page = 1, limit = 50 } = req.query;
    const offset = (page - 1) * limit;
    let query = 'SELECT * FROM operations WHERE 1=1';
    const params = [];
    if (type) {
        query += ' AND type = ?';
        params.push(type);
    }
    if (status) {
        query += ' AND status = ?';
        params.push(status);
    }
    if (search) {
        query += ' AND (reference LIKE ? OR contact LIKE ?)';
        params.push(`%${search}%`, `%${search}%`);
    }
    query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), offset);
    const stmt = db.prepare(query);
    const operations = stmt.all(...params);
    // Get product count for each operation
    const countStmt = db.prepare('SELECT COUNT(*) as count FROM operation_lines WHERE operation_id = ?');
    const operationsWithDetails = operations.map(op => ({
        ...op,
        product_count: countStmt.get(op.id).count,
    }));
    res.json({
        success: true,
        data: operationsWithDetails,
    });
});


/**
@route GET /api/operations/:id
@desc Get single operation with full details
@access Private
*/
export const getOperation = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const operation = getOperationDetails(id);
    if (!operation) {
        return res.status(404).json({
            success: false,
            message: 'Operation not found'
        });
    }
    res.json({
        success: true,
        data: operation,
    });
});


/**
@route PUT /api/operations/:id
@desc Update operation
@access Private
*/
export const updateOperation = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { contact, responsible, schedule_date, status } = req.body;
    const checkStmt = db.prepare('SELECT * FROM operations WHERE id = ?');
    const operation = checkStmt.get(id);
    if (!operation) {
        return res.status(404).json({
            success: false,
            message: 'Operation not found'
        });
    }
    if (operation.status === 'done' || operation.status === 'canceled') {
        return res.status(400).json({
            success: false,
            message: 'Cannot update completed or canceled operations'
        });
    }
    const updateStmt = db.prepare('UPDATE operations SET contact = ?, responsible = ?, schedule_date = ?, status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?');
    updateStmt.run(
        contact !== undefined ? contact : operation.contact,
        responsible !== undefined ? responsible : operation.responsible,
        schedule_date !== undefined ? schedule_date : operation.schedule_date,
        status || operation.status,
        id
    );
    const updated = getOperationDetails(id);
    res.json({
        success: true,
        message: 'Operation updated successfully',
        data: updated,
    });
});


/**
@route POST /api/operations/:id/validate
@desc Validate operation (execute stock movement)
@access Private
*/
export const validateOperation = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const opStmt = db.prepare('SELECT * FROM operations WHERE id = ?');
    const operation = opStmt.get(id);
    if (!operation) {
        return res.status(404).json({
            success: false,
            message: 'Operation not found'
        });
    }
    if (operation.status === 'done') {
        return res.status(400).json({
            success: false,
            message: 'Operation already validated'
        });
    }
    if (operation.status === 'canceled') {
        return res.status(400).json({
            success: false,
            message: 'Cannot validate canceled operation'
        });
    }
    // Get operation lines
    const linesStmt = db.prepare('SELECT ol.*, p.name as product_name FROM operation_lines ol JOIN products p ON ol.product_id = p.id WHERE ol.operation_id = ?');
    const lines = linesStmt.all(id);
    // Execute stock movements in a transaction
    const transaction = db.transaction(() => {
        for (const line of lines) {
            executeStockMovement(operation, line);
        }
        // Update operation status to done
        const updateStmt = db.prepare('UPDATE operations SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?');
        updateStmt.run(OPERATION_STATUS.DONE, id);
    });
    transaction();
    const updated = getOperationDetails(id);
    res.json({
        success: true,
        message: 'Operation validated successfully',
        data: updated,
    });
});


/**
@route POST /api/operations/:id/cancel
@desc Cancel operation
@access Private
*/
export const cancelOperation = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const checkStmt = db.prepare('SELECT * FROM operations WHERE id = ?');
    const operation = checkStmt.get(id);
    if (!operation) {
        return res.status(404).json({
            success: false,
            message: 'Operation not found'
        });
    }
    if (operation.status === 'done') {
        return res.status(400).json({
            success: false,
            message: 'Cannot cancel completed operation'
        });
    }
    const updateStmt = db.prepare('UPDATE operations SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?');
    updateStmt.run(OPERATION_STATUS.CANCELED, id);
    const updated = getOperationDetails(id);
    res.json({
        success: true,
        message: 'Operation canceled successfully',
        data: updated,
    });
});


/**
@route GET /api/operations/move-history
@desc Get move history with filters
@access Private
*/
export const getMoveHistory = asyncHandler(async (req, res) => {
    const { search, page = 1, limit = 50 } = req.query;
    const offset = (page - 1) * limit;
    let query = 'SELECT * FROM move_history WHERE 1=1';
    const params = [];
    if (search) {
        query += ' AND (reference LIKE ? OR contact LIKE ? OR product_name LIKE ?)';
        params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }
    query += ' ORDER BY date DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), offset);
    const stmt = db.prepare(query);
    const history = stmt.all(...params);
    res.json({
        success: true,
        data: history,
    });
});