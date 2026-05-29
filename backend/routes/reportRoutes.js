import express from 'express';
import { 
  getFinancialHealthScore, 
  getReportsData, 
  exportPDF, 
  exportExcel 
} from '../controllers/reportCtrl.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect); // Secure all reports routes

router.get('/health-score', getFinancialHealthScore);
router.get('/analytics', getReportsData);
router.get('/export/pdf', exportPDF);
router.get('/export/excel', exportExcel);

export default router;
