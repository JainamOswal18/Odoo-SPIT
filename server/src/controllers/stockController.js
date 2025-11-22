import db from '../config/database.js';
import { asyncHandler } from '../utils/asyncHandler.js';


/**
@route GET /api/stock
@desc Get all stock with filters
@access Private
*/
export const getAllStock = asyncHandler(async (req, res) => {
    const { warehouse_id, location_id, low_stock } = req.query;
    let query = 'SELECT s.*, p.name as product_name, p.sku, p.reorder_level, p.per_unit_cost, l.name as location_name, w.name as warehouse_name FROM stock s JOIN products p ON s.product_id = p.id JOIN locations l ON s.location_id = l.id JOIN warehouses w ON l.warehouse_id = w.id WHERE 1 = 1' ;
    const params = [];
    if (warehouse_id) {
        query += ' AND l.warehouse_id = ?';
        params.push(warehouse_id);
    }
    if (location_id) {
        query += ' AND s.location_id = ?';
        params.push(location_id);
    }
    if (low_stock === 'true') {
        query += ' AND s.quantity_on_hand <= p.reorder_level';
    }
    query += ' ORDER BY p.name';
    const stmt = db.prepare(query);
    const stock = stmt.all(...params);
    res.json({
        success: true,
        data: stock,
    });
});


/**
@route PUT /api/stock/:id
src/controllers/stockController.js
@desc Update stock quantity
@access Private
*/
export const updateStock = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { quantity_on_hand } = req.body;
    const checkStmt = db.prepare('SELECT * FROM stock WHERE id = ?');
    const stock = checkStmt.get(id);
    if (!stock) {
        return res.status(404).json({
            success: false,
            message: 'Stock record not found'
        });
    }
    const updateStmt = db.prepare('UPDATE stock SET quantity_on_hand = ?, quantity_available = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?');
    updateStmt.run(quantity_on_hand, quantity_on_hand, id);
    const getStmt = db.prepare('SELECT * FROM stock WHERE id = ?');
    const updated = getStmt.get(id);
    res.json({
        success: true,
        message: 'Stock updated successfully',
        data: updated,
    });
});


/**
@route GET /api/stock/alerts
@desc Get low stock alerts
@access Private
*/
export const getLowStockAlerts = asyncHandler(async (req, res) => {
    const stmt = db.prepare('SELECT s.*, p.name as product_name, p.sku, p.reorder_level, l.name as location_name, w.name as warehouse_name FROM stock s JOIN products p ON s.product_id = p.id JOIN locations l ON s.location_id = l.id JOIN warehouses w ON l.warehouse_id = w.id WHERE s.quantity_on_hand <= p.reorder_level ORDER BY s.quantity_on_hand ASC');
    const alerts = stmt.all();
    res.json({
        success: true,
        data: alerts,
    });
});