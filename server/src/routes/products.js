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
import { protect } from '../middleware/auth.js';
import {
    createProductValidation,
    updateProductValidation,
    idParamValidation,
    paginationValidation,
    searchValidation,
} from '../middleware/validation.js';


const router = express.Router();


router.post('/', protect, createProductValidation, createProduct);
router.get('/', protect, paginationValidation, searchValidation, getAllProducts);
router.get('/categories', protect, getCategories);
router.get('/:id', protect, idParamValidation, getProduct);
router.put('/:id', protect, updateProductValidation, updateProduct);
router.delete('/:id', protect, idParamValidation, deleteProduct);
router.get('/:id/stock', protect, idParamValidation, getProductStock);


export default router;