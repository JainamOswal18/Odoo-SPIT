import db from '../config/database.js';
import { asyncHandler } from '../utils/asyncHandler.js';


/**
@route POST /api/warehouses
@desc Create warehouse
@access Private
*/
export const createWarehouse = asyncHandler(async (req, res) => {
    const { name, short_code, address } = req.body;
    try {
        const stmt = db.prepare('INSERT INTO warehouses(name, short_code, address) VALUES(?, ?, ?)');
        const result = stmt.run(name, short_code, address || null);
        const getStmt = db.prepare('SELECT * FROM warehouses WHERE id = ?');
        const warehouse = getStmt.get(result.lastInsertRowid);
        res.status(201).json({
            success: true,
            message: 'Warehouse created successfully',
            data: warehouse,
        });
    } catch (error) {
        if (error.code === 'SQLITE_CONSTRAINT') {
            return res.status(400).json({
                success: false,
                message: 'Warehouse with this short code already exists',
            });
        }
        throw error;
    }
});


/**
@route GET /api/warehouses
@desc Get all warehouses
@access Private
*/
export const getAllWarehouses = asyncHandler(async (req, res) => {
    const stmt = db.prepare('SELECT * FROM warehouses ORDER BY created_at DESC');
    const warehouses = stmt.all();
    res.json({
        success: true,
        data: warehouses,
    });
});


/**
@route GET /api/warehouses/:id
@desc Get single warehouse
@access Private
*/
export const getWarehouse = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const stmt = db.prepare('SELECT * FROM warehouses WHERE id = ?');
    const warehouse = stmt.get(id);
    if (!warehouse) {
        return res.status(404).json({
            success: false,
            message: 'Warehouse not found'
        });
    }
    res.json({
        success: true,
        data: warehouse,
    });
});


/**
@route PUT /api/warehouses/:id
@desc Update warehouse
@access Private
*/
export const updateWarehouse = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { name, address } = req.body;
    const checkStmt = db.prepare('SELECT * FROM warehouses WHERE id = ?');
    const warehouse = checkStmt.get(id);
    if (!warehouse) {
        return res.status(404).json({
            success: false,
            message: 'Warehouse not found'
        });
    }
    const updateStmt = db.prepare('UPDATE warehouses SET name = ?, address = ? WHERE id = ?');
    updateStmt.run(
        name || warehouse.name,
        address !== undefined ? address : warehouse.address,
        id
    );
    const getStmt = db.prepare('SELECT * FROM warehouses WHERE id = ?');
    const updated = getStmt.get(id);
    res.json({
        success: true,
        message: 'Warehouse updated successfully',
        data: updated,
    });
});


/**
@route POST /api/warehouses/:id/locations
@desc Create location in warehouse
@access Private
*/
export const createLocation = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { name } = req.body;
    // Check if warehouse exists
    const checkStmt = db.prepare('SELECT * FROM warehouses WHERE id = ?');
    const warehouse = checkStmt.get(id);
    if (!warehouse) {
        return res.status(404).json({
            success: false,
            message: 'Warehouse not found'
        });
    }
    try {
        const insertStmt = db.prepare('INSERT INTO locations(warehouse_id, name) VALUES(?, ?)');
        const result = insertStmt.run(id, name);
        const getStmt = db.prepare('SELECT * FROM locations WHERE id = ?');
        const location = getStmt.get(result.lastInsertRowid);
        res.status(201).json({
            success: true,
            message: 'Location created successfully',
            data: location,
        });
    } catch (error) {
        if (error.code === 'SQLITE_CONSTRAINT') {
            return res.status(400).json({
                success: false,
                message: 'Location with this name already exists in warehouse',
            });
        }
        throw error;
    }
});


/**
@route GET /api/warehouses/:id/locations
@desc Get all locations in warehouse
@access Private
*/
export const getLocations = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const stmt = db.prepare('SELECT * FROM locations WHERE warehouse_id = ? ORDER BY created_at DESC');
    const locations = stmt.all(id);
    res.json({
        success: true,
        data: locations,
    });
});
