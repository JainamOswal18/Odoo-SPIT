import express from 'express';
import {
    createOperation,
    getOperations,
    getOperation,
    updateOperation,
    validateOperation,
    cancelOperation,
    getMoveHistory,
} from '../controllers/operationController.js';
import { protect, authorize } from '../middleware/auth.js';
import {
    createOperationValidation,
    updateOperationValidation,
    idParamValidation,
    paginationValidation,
    searchValidation,
} from '../middleware/validation.js';


const router = express.Router();


// Move history - all authenticated users can view
router.get('/move-history', protect, paginationValidation, searchValidation,
    getMoveHistory);

// Operations CRUD
router.post('/', protect, createOperationValidation, createOperation);
router.get('/', protect, paginationValidation, searchValidation, getOperations);
router.get('/:id', protect, idParamValidation, getOperation);
router.put('/:id', protect, updateOperationValidation, updateOperation);

// Validate and Cancel - only managers and admins
router.post('/:id/validate', protect, authorize('inventory_manager', 'admin'), idParamValidation, validateOperation);
router.post('/:id/cancel', protect, authorize('inventory_manager', 'admin'), idParamValidation, cancelOperation);


export default router;