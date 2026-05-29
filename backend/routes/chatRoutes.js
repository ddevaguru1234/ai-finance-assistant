import express from 'express';
import { 
  getChatHistory, 
  sendMessage, 
  clearChat 
} from '../controllers/chatCtrl.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect); // Secure all chatbot routes

router.route('/')
  .get(getChatHistory)
  .post(sendMessage)
  .delete(clearChat);

export default router;
