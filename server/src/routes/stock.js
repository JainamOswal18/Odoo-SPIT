import express from 'express';
import { getAllStock, updateStock, getLowStockAlerts } from
    '../controllers/stockController.js';
import { protect } from '../middleware/auth.js';
import { idParamValidation } from '../middleware/validation.js';


const router = express.Router();


router.get('/', protect, getAllStock);
router.get('/alerts', protect, getLowStockAlerts);
router.put('/:id', protect, idParamValidation, updateStock);


export default router;