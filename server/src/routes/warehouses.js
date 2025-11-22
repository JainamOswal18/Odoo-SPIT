import express from 'express';
import {
    createWarehouse,
    getAllWarehouses,
    getWarehouse,
    updateWarehouse,
    createLocation,
    getLocations,
} from '../controllers/warehouseController.js';
import { protect, authorize } from '../middleware/auth.js';
import {
    createWarehouseValidation,
    createLocationValidation,
    idParamValidation,
} from '../middleware/validation.js';


const router = express.Router();


// Read operations - all authenticated users can view
router.get('/', protect, getAllWarehouses);
router.get('/:id', protect, idParamValidation, getWarehouse);
router.get('/:id/locations', protect, idParamValidation, getLocations);

// Write operations - only managers and admins
router.post('/', protect, authorize('inventory_manager', 'admin'), createWarehouseValidation, createWarehouse);
router.put('/:id', protect, authorize('inventory_manager', 'admin'), idParamValidation, updateWarehouse);
router.post('/:id/locations', protect, authorize('inventory_manager', 'admin'), createLocationValidation, createLocation);


export default router;