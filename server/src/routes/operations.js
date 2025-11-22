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
import { protect } from '../middleware/auth.js';
import {
    createOperationValidation,
    updateOperationValidation,
    idParamValidation,
    paginationValidation,
    searchValidation,
} from '../middleware/validation.js';


const router = express.Router();


// Move history
router.get('/move-history', protect, paginationValidation, searchValidation,
    getMoveHistory);

// Operations CRUD
router.post('/', protect, createOperationValidation, createOperation);
router.get('/', protect, paginationValidation, searchValidation, getOperations);
router.get('/:id', protect, idParamValidation, getOperation);
router.put('/:id', protect, updateOperationValidation, updateOperation);
router.post('/:id/validate', protect, idParamValidation, validateOperation);
router.post('/:id/cancel', protect, idParamValidation, cancelOperation);


export default router;