import express from 'express';
import {
    createWarehouse,
    getAllWarehouses,
    getWarehouse,
    updateWarehouse,
    createLocation,
    getLocations,
} from '../controllers/warehouseController.js';
import { protect } from '../middleware/auth.js';
import {
    createWarehouseValidation,
    createLocationValidation,
    idParamValidation,
} from '../middleware/validation.js';


const router = express.Router();


router.post('/', protect, createWarehouseValidation, createWarehouse);
router.get('/', protect, getAllWarehouses);
router.get('/:id', protect, idParamValidation, getWarehouse);
router.put('/:id', protect, idParamValidation, updateWarehouse);
router.post('/:id/locations', protect, createLocationValidation, createLocation);
router.get('/:id/locations', protect, idParamValidation, getLocations);


export default router;