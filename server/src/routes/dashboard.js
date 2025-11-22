import express from 'express';
import { getStats, getOperationsSummary, getStockMovement, getInventoryByCategory } from '../controllers/dashboardController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();


router.get('/stats', protect, getStats);
router.get('/operations', protect, getOperationsSummary);
router.get('/stock-movement', protect, getStockMovement);
router.get('/inventory-by-category', protect, getInventoryByCategory);


export default router;