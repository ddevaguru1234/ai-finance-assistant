import express from 'express';
import { 
  getBudgets, 
  setBudget, 
  deleteBudget, 
  getBudgetRecommendations 
} from '../controllers/budgetCtrl.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect); // Secure all budget routes

router.route('/')
  .get(getBudgets)
  .post(setBudget);

router.get('/recommendations', getBudgetRecommendations);

router.route('/:id')
  .delete(deleteBudget);

export default router;
