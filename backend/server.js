import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';

// Load routes
import authRoutes from './routes/authRoutes.js';
import transactionRoutes from './routes/transactionRoutes.js';
import budgetRoutes from './routes/budgetRoutes.js';
import savingsRoutes from './routes/savingsRoutes.js';
import chatRoutes from './routes/chatRoutes.js';
import reportRoutes from './routes/reportRoutes.js';
import bankRoutes from './routes/bankRoutes.js';

// Load Environment variables
dotenv.config();

// Connect to Database
connectDB();

const app = express();

// Standard Middlewares
app.use(cors({
  origin: '*', // Allow all origins in dev environment
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Root Hello Healthcheck Route
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'AI-Powered Personal Finance Assistant API is online and fully healthy! 🚀',
    version: '1.0.0',
    timestamp: new Date(),
  });
});

// Mount Custom Module API Routes
app.use('/api/auth', authRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/budgets', budgetRoutes);
app.use('/api/savings', savingsRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/bank', bankRoutes);

// Page Not Found Handler
app.use(notFound);

// Global Error Handler Middleware
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`\x1b[35m%s\x1b[0m`, `Server is running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
  console.log(`\x1b[35m%s\x1b[0m`, `Health Check: http://localhost:${PORT}/`);
});
