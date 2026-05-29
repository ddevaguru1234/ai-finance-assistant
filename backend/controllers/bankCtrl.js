import Transaction from '../models/Transaction.js';

// @desc    Get linked mock bank accounts
// @route   GET /api/bank/accounts
// @access  Private
export const getLinkedAccounts = async (req, res, next) => {
  try {
    // Generate static mock bank accounts for the user session
    const accounts = [
      {
        id: 'acc_1',
        institution: 'State Bank of India',
        name: 'SBI Checking Account',
        type: 'Checking',
        mask: '4920',
        balance: 48250.40,
        currency: 'INR',
      },
      {
        id: 'acc_2',
        institution: 'HDFC Bank',
        name: 'HDFC Titanium Credit Card',
        type: 'Credit Card',
        mask: '8821',
        balance: 14200.00, // current balance
        limit: 150000.00,
        currency: 'INR',
      },
      {
        id: 'acc_3',
        institution: 'ICICI Bank',
        name: 'ICICI Wealth Savings',
        type: 'Savings',
        mask: '9002',
        balance: 120500.00,
        currency: 'INR',
      }
    ];

    res.json({
      success: true,
      count: accounts.length,
      accounts,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Link a mock bank account
// @route   POST /api/bank/link
// @access  Private
export const linkBankAccount = async (req, res, next) => {
  try {
    const { institutionName, accountType } = req.body;

    if (!institutionName) {
      res.status(400);
      throw new Error('Please specify a bank institution');
    }

    const randomMask = Math.floor(1000 + Math.random() * 9000).toString();
    const newAccount = {
      id: `acc_${Math.floor(10 + Math.random() * 90)}`,
      institution: institutionName,
      name: `${institutionName} Linked ${accountType || 'Checking'}`,
      type: accountType || 'Checking',
      mask: randomMask,
      balance: Math.floor(10000 + Math.random() * 90000),
      currency: 'INR',
    };

    res.status(201).json({
      success: true,
      message: `Successfully connected ${institutionName} secure vault!`,
      account: newAccount,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Simulate real-time transaction synchronization
// @route   POST /api/bank/sync
// @access  Private
export const syncBankTransactions = async (req, res, next) => {
  try {
    const userId = req.user._id;

    // Check if synced transactions already exist to prevent duplicate clusters on sync button spam
    const existingSyncsCount = await Transaction.countDocuments({ userId, isBankSynced: true });
    
    if (existingSyncsCount > 5) {
      return res.json({
        success: true,
        message: 'Your transactions are already fully synchronized and up to date!',
        syncedCount: 0,
      });
    }

    // Set of highly realistic starter mock transactions
    const mockSyncTransactions = [
      {
        amount: 32000,
        type: 'income',
        category: 'Others',
        description: 'Employer Monthly Paycheck',
        date: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000), // 25 days ago
        isBankSynced: true,
      },
      {
        amount: 8500,
        type: 'expense',
        category: 'Bills',
        description: 'Home Rent Auto-Debit',
        date: new Date(Date.now() - 24 * 24 * 60 * 60 * 1000),
        isBankSynced: true,
      },
      {
        amount: 1450,
        type: 'expense',
        category: 'Food',
        description: 'McDonalds Family Meal',
        date: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
        isBankSynced: true,
      },
      {
        amount: 699,
        type: 'expense',
        category: 'Bills',
        description: 'Netflix Monthly Premium',
        date: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
        isBankSynced: true,
      },
      {
        amount: 2500,
        type: 'expense',
        category: 'Shopping',
        description: 'Amazon Prime Shopping Mall',
        date: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000),
        isBankSynced: true,
      },
      {
        amount: 350,
        type: 'expense',
        category: 'Transport',
        description: 'Uber Commute Airport Ride',
        date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
        isBankSynced: true,
      },
      {
        amount: 1800,
        type: 'expense',
        category: 'Healthcare',
        description: 'Apollo Pharmacy Medicines',
        date: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000),
        isBankSynced: true,
      },
      {
        amount: 5000,
        type: 'expense',
        category: 'Investment',
        description: 'Groww Mutual Funds SIP SIP',
        date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        isBankSynced: true,
      },
      {
        amount: 1200,
        type: 'expense',
        category: 'Entertainment',
        description: 'PVR Cinemas Movie Tickets',
        date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        isBankSynced: true,
      }
    ];

    // Bulk insert mock transactions
    const transactionsToInsert = mockSyncTransactions.map(t => ({
      ...t,
      userId,
    }));

    const inserted = await Transaction.insertMany(transactionsToInsert);

    res.status(201).json({
      success: true,
      message: `Successfully synchronized ${inserted.length} transactions from SBI & ICICI Vaults!`,
      syncedCount: inserted.length,
      transactions: inserted,
    });
  } catch (error) {
    next(error);
  }
};
