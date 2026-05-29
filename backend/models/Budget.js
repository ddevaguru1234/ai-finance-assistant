import mongoose from 'mongoose';

const budgetSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    category: {
      type: String,
      required: [true, 'Please specify category'],
      enum: [
        'Food',
        'Shopping',
        'Transport',
        'Bills',
        'Entertainment',
        'Healthcare',
        'Investment',
        'Education',
        'Others',
      ],
    },
    limit: {
      type: Number,
      required: [true, 'Please specify budget limit'],
      min: [0, 'Limit cannot be negative'],
    },
    month: {
      type: Number,
      required: true,
      default: () => new Date().getMonth() + 1, // 1-12
    },
    year: {
      type: Number,
      required: true,
      default: () => new Date().getFullYear(),
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate budgets for the same category in the same month/year per user
budgetSchema.index({ userId: 1, category: 1, month: 1, year: 1 }, { unique: true });

const Budget = mongoose.model('Budget', budgetSchema);

export default Budget;
