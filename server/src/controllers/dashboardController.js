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


/**
@route GET /api/dashboard/stock-movement
@desc Get stock movement data for charts (last 7 days)
@access Private
*/
export const getStockMovement = asyncHandler(async (req, res) => {
    const { days = 7 } = req.query;

    // Get movements from move_history grouped by day and type
    const query = `
        SELECT
            date(date) as day,
            operation_type,
            SUM(quantity) as total_quantity
        FROM move_history
        WHERE date >= datetime('now', '-${parseInt(days)} days')
        GROUP BY date(date), operation_type
        ORDER BY day ASC
    `;

    const movements = db.prepare(query).all();

    // Generate last N days
    const result = [];
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    for (let i = parseInt(days) - 1; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];
        const dayName = dayNames[date.getDay()];

        const dayMovements = movements.filter(m => m.day === dateStr);
        const incoming = dayMovements.filter(m => m.operation_type === 'receipt').reduce((sum, m) => sum + m.total_quantity, 0);
        const outgoing = dayMovements.filter(m => m.operation_type === 'delivery').reduce((sum, m) => sum + m.total_quantity, 0);

        result.push({
            name: dayName,
            date: dateStr,
            incoming,
            outgoing
        });
    }

    res.json({
        success: true,
        data: result
    });
});


/**
@route GET /api/dashboard/inventory-by-category
@desc Get inventory totals grouped by category
@access Private
*/
export const getInventoryByCategory = asyncHandler(async (req, res) => {
    const query = `
        SELECT
            p.category,
            SUM(s.quantity_on_hand) as total_quantity,
            COUNT(DISTINCT p.id) as product_count
        FROM products p
        LEFT JOIN stock s ON p.id = s.product_id
        WHERE p.category IS NOT NULL AND p.category != ''
        GROUP BY p.category
        ORDER BY total_quantity DESC
    `;

    const categories = db.prepare(query).all();

    // Transform to chart format
    const data = categories.map(c => ({
        name: c.category || 'Uncategorized',
        value: c.total_quantity || 0,
        productCount: c.product_count
    }));

    res.json({
        success: true,
        data
    });
});