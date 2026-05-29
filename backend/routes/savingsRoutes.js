import express from 'express';
import { 
  getSavingsGoals, 
  addSavingsGoal, 
  updateSavingsGoal, 
  deleteSavingsGoal, 
  simulateSavings 
} from '../controllers/savingsCtrl.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect); // Secure all savings routes

router.route('/')
  .get(getSavingsGoals)
  .post(addSavingsGoal);

router.post('/simulate', simulateSavings);

router.route('/:id')
  .put(updateSavingsGoal)
  .delete(deleteSavingsGoal);

export default router;
