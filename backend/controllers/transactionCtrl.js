import Transaction from '../models/Transaction.js';
import Budget from '../models/Budget.js';

// AI Auto-Categorization Helper
const autoCategorize = (description) => {
  if (!description) return 'Others';
  
  const text = description.toLowerCase();
  
  const mappings = {
    Food: ['mcdonald', 'burger', 'pizza', 'food', 'restaurant', 'starbucks', 'coffee', 'dinner', 'lunch', 'grocery', 'groceries', 'swiggy', 'zomato', 'eat', 'cafe', 'kfc', 'subway', 'bakery', 'sweets'],
    Shopping: ['amazon', 'walmart', 'nike', 'shopping', 'clothes', 'mall', 'flipkart', 'myntra', 'zara', 'boots', 'shoes', 'supermarket', 'fashion', 'gift'],
    Transport: ['uber', 'ola', 'train', 'flight', 'taxi', 'metro', 'bus', 'petrol', 'gas', 'fuel', 'commute', 'toll', 'cab', 'airline'],
    Bills: ['electricity', 'water', 'rent', 'wifi', 'internet', 'broadband', 'mobile bill', 'recharge', 'utility', 'utilities', 'phone bill', 'house rent', 'maintenance'],
    Entertainment: ['movie', 'cinema', 'club', 'bar', 'concert', 'game', 'steam', 'ps5', 'pub', 'beer', 'wine', 'theater', 'netflix', 'spotify', 'disney', 'prime video', 'bowling', 'party'],
    Healthcare: ['doctor', 'hospital', 'dentist', 'pharmacy', 'medicine', 'health', 'clinic', 'insurance', 'medical', 'optician', 'physio'],
    Investment: ['stocks', 'mutual fund', 'crypto', 'bitcoin', 'investment', 'sip', 'gold', 'share', 'shares', 'equity', 'bonds', 'fd'],
    Education: ['course', 'udemy', 'coursera', 'book', 'school', 'college', 'fees', 'tutor', 'stationery', 'tuition', 'class', 'workshop'],
  };

  for (const [category, keywords] of Object.entries(mappings)) {
    if (keywords.some(keyword => text.includes(keyword))) {
      return category;
    }
  }

  return 'Others';
};

// @desc    Get all user transactions (with filters, search & pagination)
// @route   GET /api/transactions
// @access  Private
export const getTransactions = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { 
      search, 
      type, 
      category, 
      startDate, 
      endDate, 
      page = 1, 
      limit = 10,
      sortBy = 'date',
      sortOrder = 'desc'
    } = req.query;

    // Build filter query object
    const query = { userId };

    // Search filter
    if (search) {
      query.description = { $regex: search, $options: 'i' };
    }

    // Type filter
    if (type && type !== 'all') {
      query.type = type;
    }

    // Category filter
    if (category && category !== 'all') {
      query.category = category;
    }

    // Date range filter
    if (startDate || endDate) {
      query.date = {};
      if (startDate) {
        query.date.$gte = new Date(startDate);
      }
      if (endDate) {
        // Set to end of the day
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        query.date.$lte = end;
      }
    }

    // Pagination calculations
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    // Sorting
    const sort = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

    // Execute queries
    const transactions = await Transaction.find(query)
      .sort(sort)
      .skip(skip)
      .limit(limitNum);

    const total = await Transaction.countDocuments(query);

    // Calculate dynamic stats for currently filtered range
    const allFiltered = await Transaction.find(query);
    let totalIncome = 0;
    let totalExpenses = 0;
    
    allFiltered.forEach(t => {
      if (t.type === 'income') totalIncome += t.amount;
      else totalExpenses += t.amount;
    });

    res.json({
      success: true,
      count: transactions.length,
      totalPages: Math.ceil(total / limitNum),
      currentPage: pageNum,
      totalRecords: total,
      totalFilteredIncome: totalIncome,
      totalFilteredExpense: totalExpenses,
      transactions,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add a new transaction (auto-categorizes if category is 'Others' or not provided)
// @route   POST /api/transactions
// @access  Private
export const addTransaction = async (req, res, next) => {
  try {
    const userId = req.user._id;
    let { amount, type, category, description, date } = req.body;

    if (!amount || !type || !description) {
      res.status(400);
      throw new Error('Please fill in required fields (amount, type, description)');
    }

    // Trigger AI Auto-Categorization if category is empty or set as default 'Others'
    if (!category || category === 'Others' || category.trim() === '') {
      category = autoCategorize(description);
    }

    const transaction = await Transaction.create({
      userId,
      amount,
      type,
      category,
      description,
      date: date || new Date(),
    });

    // Check budget alert conditions if it is an expense
    let budgetAlert = null;
    if (type === 'expense') {
      const transDate = new Date(date || Date.now());
      const month = transDate.getMonth() + 1;
      const year = transDate.getFullYear();

      // Find budget for this category
      const budget = await Budget.findOne({ userId, category, month, year });
      if (budget) {
        // Calculate total spent in this category for this month
        const spentRecords = await Transaction.find({
          userId,
          category,
          type: 'expense',
          date: {
            $gte: new Date(year, month - 1, 1),
            $lte: new Date(year, month, 0, 23, 59, 59, 999)
          }
        });

        const totalSpent = spentRecords.reduce((sum, r) => sum + r.amount, 0);

        if (totalSpent > budget.limit) {
          budgetAlert = {
            triggered: true,
            message: `Overspending Alert! You have exceeded your ${category} budget of ₹${budget.limit}. Spent: ₹${totalSpent}.`,
            severity: 'danger',
          };
        } else if (totalSpent >= budget.limit * 0.8) {
          budgetAlert = {
            triggered: true,
            message: `Warning! You have used ${Math.round((totalSpent / budget.limit) * 100)}% of your ${category} budget of ₹${budget.limit}. Spent: ₹${totalSpent}.`,
            severity: 'warning',
          };
        }
      }
    }

    res.status(201).json({
      success: true,
      message: 'Transaction added successfully!',
      transaction,
      budgetAlert,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update an existing transaction
// @route   PUT /api/transactions/:id
// @access  Private
export const updateTransaction = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const transactionId = req.params.id;
    let { amount, type, category, description, date } = req.body;

    const transaction = await Transaction.findOne({ _id: transactionId, userId });
    if (!transaction) {
      res.status(404);
      throw new Error('Transaction not found or unauthorized');
    }

    // Auto-recategorize if description is changed but category was 'Others' or explicitly requested
    if (description && (!category || category === 'Others' || req.body.reCategorize)) {
      category = autoCategorize(description);
    }

    transaction.amount = amount !== undefined ? amount : transaction.amount;
    transaction.type = type || transaction.type;
    transaction.category = category || transaction.category;
    transaction.description = description || transaction.description;
    transaction.date = date || transaction.date;

    const updatedTransaction = await transaction.save();

    // Check budget alert conditions if it is an expense
    let budgetAlert = null;
    if (transaction.type === 'expense') {
      const transDate = new Date(transaction.date);
      const month = transDate.getMonth() + 1;
      const year = transDate.getFullYear();

      const budget = await Budget.findOne({ userId, category: transaction.category, month, year });
      if (budget) {
        const spentRecords = await Transaction.find({
          userId,
          category: transaction.category,
          type: 'expense',
          date: {
            $gte: new Date(year, month - 1, 1),
            $lte: new Date(year, month, 0, 23, 59, 59, 999)
          }
        });
        const totalSpent = spentRecords.reduce((sum, r) => sum + r.amount, 0);

        if (totalSpent > budget.limit) {
          budgetAlert = {
            triggered: true,
            message: `Overspending Alert! You have exceeded your ${transaction.category} budget of ₹${budget.limit}. Spent: ₹${totalSpent}.`,
            severity: 'danger',
          };
        } else if (totalSpent >= budget.limit * 0.8) {
          budgetAlert = {
            triggered: true,
            message: `Warning! You have used ${Math.round((totalSpent / budget.limit) * 100)}% of your ${transaction.category} budget of ₹${budget.limit}. Spent: ₹${totalSpent}.`,
            severity: 'warning',
          };
        }
      }
    }

    res.json({
      success: true,
      message: 'Transaction updated successfully!',
      transaction: updatedTransaction,
      budgetAlert,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a transaction
// @route   DELETE /api/transactions/:id
// @access  Private
export const deleteTransaction = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const transactionId = req.params.id;

    const transaction = await Transaction.findOne({ _id: transactionId, userId });
    if (!transaction) {
      res.status(404);
      throw new Error('Transaction not found or unauthorized');
    }

    await transaction.deleteOne();

    res.json({
      success: true,
      message: 'Transaction deleted successfully!',
    });
  } catch (error) {
    next(error);
  }
};
