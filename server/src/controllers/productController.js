import db from '../config/database.js';
import { asyncHandler } from '../utils/asyncHandler.js';


/**
@route POST /api/products
@desc Create new product
@access Private
*/
export const createProduct = asyncHandler(async (req, res) => {
    const {
        name,
        sku,
        category,
        unit_of_measure,
        per_unit_cost,
        reorder_level
    } = req.body;
    
    const stmt = db.prepare('INSERT INTO products(name, sku, category, unit_of_measure, per_unit_cost, reorder_level) VALUES(?, ?, ?, ?, ?, ?)');
    
    try {
        const result = stmt.run(
            name,
            sku,
            category || null,
            unit_of_measure || 'Units',
            per_unit_cost || 0,
            reorder_level || 10
        );
        const getStmt = db.prepare('SELECT * FROM products WHERE id = ?');
        const product = getStmt.get(result.lastInsertRowid);
        
        res.status(201).json({
            success: true,
            message: 'Product created successfully',
            data: product,
        });
    } catch (error) {
        if (error.code === 'SQLITE_CONSTRAINT') {
            return res.status(400).json({
                success: false,
                message: 'Product with this SKU already exists',
            });
        }
        throw error;
    }
});


/**
@route GET /api/products
@desc Get all products with pagination and filters
@access Private
*/
export const getAllProducts = asyncHandler(async (req, res) => {

    const { page = 1, limit = 50, search, category } = req.query;

    const offset = (page - 1) * limit;

    let query = 'SELECT * FROM products WHERE 1=1';
    const params = [];

    if (search) {
        query += ' AND (name LIKE ? OR sku LIKE ?)';
        params.push(`%${search}%`, `%${search}%`);
    }
    if (category) {
        query += ' AND category = ?';
        params.push(category);
    }

    query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), offset);
    const stmt = db.prepare(query);
    const products = stmt.all(...params);

    // Get total count
    let countQuery = 'SELECT COUNT(*) as total FROM products WHERE 1=1';
    const countParams = [];
    if (search) {
        countQuery += ' AND (name LIKE ? OR sku LIKE ?)';
        countParams.push(`%${search}%`, `%${search}%`);
    }
    if (category) {
        countQuery += ' AND category = ?';
        countParams.push(category);
    }
    const countStmt = db.prepare(countQuery);
    const { total } = countStmt.get(...countParams);
    res.json({
        success: true,
        data: {
            products,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                pages: Math.ceil(total / limit),
            },
        },
    });
});


/**
@route GET /api/products/:id
@desc Get single product
@access Private
*/
export const getProduct = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const stmt = db.prepare('SELECT * FROM products WHERE id = ?');
    const product = stmt.get(id);
    if (!product) {
        return res.status(404).json({
            success: false,
            message: 'Product not found'
        });
    }
    res.json({
        success: true,
        data: product,
    });
});


/**
@route PUT /api/products/:id
@desc Update product
@access Private
*/
export const updateProduct = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { name, category, unit_of_measure, per_unit_cost, reorder_level } = req.body;
    // Check if product exists
    const checkStmt = db.prepare('SELECT * FROM products WHERE id = ?');
    const product = checkStmt.get(id);
    if (!product) {
        return res.status(404).json({
            success: false,
            message: 'Product not found'
        });
    }
    // Update product
    const updateStmt = db.prepare('UPDATE products SET name = ?, category = ?, unit_of_measure = ?, per_unit_cost = ?, reorder_level = ? WHERE id = ?');
    updateStmt.run(
        name || product.name,
        category !== undefined ? category : product.category,
        unit_of_measure || product.unit_of_measure,
        per_unit_cost !== undefined ? per_unit_cost : product.per_unit_cost,
        reorder_level !== undefined ? reorder_level : product.reorder_level,
        id
    );
    const getStmt = db.prepare('SELECT * FROM products WHERE id = ?');
    const updatedProduct = getStmt.get(id);
    res.json({
        success: true,
        message: 'Product updated successfully',
        data: updatedProduct,
    });
});


/**
@route DELETE /api/products/:id
@desc Delete product
@access Private
*/
export const deleteProduct = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const checkStmt = db.prepare('SELECT * FROM products WHERE id = ?');
    const product = checkStmt.get(id);
    if (!product) {
        return res.status(404).json({
            success: false,
            message: 'Product not found'
        });
    }
    const deleteStmt = db.prepare('DELETE FROM products WHERE id = ?');
    deleteStmt.run(id);
    res.json({
        success: true,
        message: 'Product deleted successfully',
    });
});


/**
@route GET /api/products/:id/stock
@desc Get product stock by location
@access Private
*/
export const getProductStock = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const stmt = db.prepare('SELECT s.*, l.name as location_name, w.name as warehouse_name FROM stock s JOIN locations l ON s.location_id = l.id JOIN warehouses w ON l.warehouse_id = w.id WHERE s.product_id = ?');
    const stock = stmt.all(id);
    res.json({
        success: true,
        data: stock,
    });
});


/**
@route GET /api/products/categories
@desc Get all product categories
@access Private
*/
export const getCategories = asyncHandler(async (req, res) => {
    const stmt = db.prepare('SELECT DISTINCT category FROM products WHERE category IS NOT NULL ORDER BY category');
    const categories = stmt.all();
    res.json({
        success: true,
        data: categories.map(c => c.category),
    });
});