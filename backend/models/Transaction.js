import mongoose from 'mongoose';

const transactionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    amount: {
      type: Number,
      required: [true, 'Please provide an amount'],
      min: [0.01, 'Amount must be greater than 0'],
    },
    type: {
      type: String,
      enum: ['income', 'expense'],
      required: [true, 'Please specify transaction type (income/expense)'],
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
      default: 'Others',
    },
    description: {
      type: String,
      required: [true, 'Please provide a description'],
      trim: true,
    },
    date: {
      type: Date,
      default: Date.now,
      index: true,
    },
    isBankSynced: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

const Transaction = mongoose.model('Transaction', transactionSchema);

export default Transaction;
