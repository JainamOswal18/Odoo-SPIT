import express from 'express';
import {
    createProduct,
    getAllProducts,
    getProduct,
    updateProduct,
    deleteProduct,
    getProductStock,
    getCategories,
} from '../controllers/productController.js';
import { protect, authorize } from '../middleware/auth.js';
import {
    createProductValidation,
    updateProductValidation,
    idParamValidation,
    paginationValidation,
    searchValidation,
} from '../middleware/validation.js';


const router = express.Router();


router.post('/', protect, authorize('inventory_manager', 'admin'), createProductValidation, createProduct);
router.get('/', protect, paginationValidation, searchValidation, getAllProducts);
router.get('/categories', protect, getCategories);
router.get('/:id', protect, idParamValidation, getProduct);
router.put('/:id', protect, authorize('inventory_manager', 'admin'), updateProductValidation, updateProduct);
router.delete('/:id', protect, authorize('inventory_manager', 'admin'), idParamValidation, deleteProduct);
router.get('/:id/stock', protect, idParamValidation, getProductStock);


export default router;