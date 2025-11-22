import db from '../config/database.js';
import { asyncHandler } from '../utils/asyncHandler.js';


/**
@route GET /api/dashboard/stats
@desc Get dashboard KPI statistics
@access Private
*/
export const getStats = asyncHandler(async (req, res) => {
    // Total products in stock
    const totalProducts = db.prepare('SELECT COUNT(DISTINCT product_id) as count FROM stock WHERE quantity_on_hand > 0').get();
    // Low stock items (below reorder level)
    const lowStock = db.prepare('SELECT COUNT(DISTINCT s.product_id) as count FROM stock s JOIN products p ON s.product_id = p.id WHERE s.quantity_on_hand <= p.reorder_level AND s.quantity_on_hand > 0').get();
    // Out of stock items
    const outOfStock = db.prepare('SELECT COUNT(DISTINCT product_id) as count FROM stock WHERE quantity_on_hand = 0').get();
    // Pending receipts
    const pendingReceipts = db.prepare('SELECT COUNT(*) as count FROM operations WHERE type = \'receipt\' AND status IN(\'draft\', \'waiting\', \'ready\')').get();
    // Pending deliveries
    const pendingDeliveries = db.prepare('SELECT COUNT(*) as count FROM operations WHERE type = \'delivery\' AND status IN(\'draft\', \'waiting\', \'ready\')').get();
    // Scheduled transfers
    const scheduledTransfers = db.prepare('SELECT COUNT(*) as count FROM operations WHERE type = \'transfer\' AND status IN(\'draft\', \'waiting\', \'ready\')').get();

    res.json({
        success: true,
        data: {
            totalProducts: totalProducts.count,
            lowStock: lowStock.count,
            outOfStock: outOfStock.count,
            pendingReceipts: pendingReceipts.count,
            pendingDeliveries: pendingDeliveries.count,
            scheduledTransfers: scheduledTransfers.count,
        },
    });
});


/**
@route GET /api/dashboard/operations
@desc Get operations summary with filters
@access Private
*/
export const getOperationsSummary = asyncHandler(async (req, res) => {
    const { type, status } = req.query;

    let query = 'SELECT o.*, COUNT(ol.id) as product_count FROM operations o LEFT JOIN operation_lines ol ON o.id = ol.operation_id WHERE 1 = 1';
    
    const params = [];

    if (type) {
        query += ' AND o.type = ?';
        params.push(type);
    }

    if (status) {
        query += ' AND o.status = ?';
        params.push(status);
    }

    query += ' GROUP BY o.id ORDER BY o.created_at DESC LIMIT 50';
    
    const stmt = db.prepare(query);
    const operations = stmt.all(...params);
    res.json({
        success: true,
        data: operations,
    });
});