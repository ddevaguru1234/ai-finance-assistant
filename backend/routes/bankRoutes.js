import express from 'express';
import { 
  getLinkedAccounts, 
  linkBankAccount, 
  syncBankTransactions 
} from '../controllers/bankCtrl.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect); // Secure all bank routes

router.get('/accounts', getLinkedAccounts);
router.post('/link', linkBankAccount);
router.post('/sync', syncBankTransactions);

export default router;
