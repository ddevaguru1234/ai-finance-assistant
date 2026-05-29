import ChatHistory from '../models/ChatHistory.js';
import Transaction from '../models/Transaction.js';
import Budget from '../models/Budget.js';
import SavingsGoal from '../models/SavingsGoal.js';
import { GoogleGenerativeAI } from '@google/generative-ai';

// Initialize Gemini API if key is available
let genAI = null;
if (process.env.GEMINI_API_KEY) {
  try {
    genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  } catch (err) {
    console.error('Failed to initialize Gemini AI Client:', err.message);
  }
}

// @desc    Get user chat history
// @route   GET /api/chat
// @access  Private
export const getChatHistory = async (req, res, next) => {
  try {
    const userId = req.user._id;
    let chat = await ChatHistory.findOne({ userId });
    
    if (!chat) {
      // Create fresh chat history with a warm greeting from Cleo-style virtual assistant
      chat = await ChatHistory.create({
        userId,
        messages: [
          {
            role: 'model',
            content: `Hello ${req.user.name}! 👋 I am your AI Virtual Personal Finance Assistant. I can track your budgets, analyze expenses, forecast savings goals, and answer questions. Try asking: \n\n* *"How much did I spend this month?"*\n* *"What is my biggest expense category?"*\n* *"Show my spending trends"*`,
          }
        ]
      });
    }

    res.json({
      success: true,
      messages: chat.messages,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Send a message to the AI Chatbot (Gemini + Local NLP Analytics Engine)
// @route   POST /api/chat
// @access  Private
export const sendMessage = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { message } = req.body;

    if (!message || message.trim() === '') {
      res.status(400);
      throw new Error('Message content cannot be empty');
    }

    // 1. Fetch user context (transactions, budgets, savings goals)
    const now = new Date();
    const currentMonth = now.getMonth() + 1;
    const currentYear = now.getFullYear();

    const transactions = await Transaction.find({ userId });
    const budgets = await Budget.find({ userId, month: currentMonth, year: currentYear });
    const savingsGoals = await SavingsGoal.find({ userId });

    // Calculate quick metrics for the engine
    let totalIncome = 0;
    let totalExpense = 0;
    const categorySpend = {};
    
    transactions.forEach(t => {
      // Count current month
      const tDate = new Date(t.date);
      if (tDate.getMonth() + 1 === currentMonth && tDate.getFullYear() === currentYear) {
        if (t.type === 'income') {
          totalIncome += t.amount;
        } else {
          totalExpense += t.amount;
          categorySpend[t.category] = (categorySpend[t.category] || 0) + t.amount;
        }
      }
    });

    const netSavings = totalIncome - totalExpense;

    // 2. Persist user's message
    let chat = await ChatHistory.findOne({ userId });
    if (!chat) {
      chat = new ChatHistory({ userId, messages: [] });
    }
    chat.messages.push({ role: 'user', content: message });

    // 3. Process chatbot response (Gemini API or intelligent Local Fallback)
    let aiResponseText = '';
    let responseMetadata = { chartType: null, chartData: [] };

    // --- INTERACTIVE SYSTEM PROMPTING VIA GEMINI ---
    if (process.env.GEMINI_API_KEY && genAI) {
      try {
        const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
        
        // Build rich background prompt
        const systemPrompt = `You are a premium AI personal finance assistant. Here is the user's financial details for this month (${currentMonth}/${currentYear}):
- User Name: ${req.user.name}
- Total Income: ₹${totalIncome}
- Total Expenses: ₹${totalExpense}
- Net Savings: ₹${totalIncome - totalExpense}
- Budgets: ${JSON.stringify(budgets.map(b => ({ category: b.category, limit: b.limit })))}
- Category Spending: ${JSON.stringify(categorySpend)}
- Savings Goals: ${JSON.stringify(savingsGoals.map(s => ({ title: s.title, target: s.targetAmount, current: s.currentAmount })))}
- Recent Transactions (up to 15): ${JSON.stringify(transactions.slice(-15).map(t => ({ desc: t.description, amt: t.amount, cat: t.category, type: t.type })))}

Guidelines:
1. Provide short, concise, and smart finance feedback (similar to Cleo AI or YNAB).
2. Answer the user's question directly. Use Indian Rupee (₹) symbol.
3. If they ask about spending breakdown, trends, or visual graphs, structure your reply and note that you are providing raw graph data.
`;

        const result = await model.generateContent([systemPrompt, ...chat.messages.slice(-6).map(m => `${m.role}: ${m.content}`), `user: ${message}`]);
        const response = await result.response;
        aiResponseText = response.text();

        // Detect if graph rendering is requested by Gemini response to set metadata
        const lowerMsg = message.toLowerCase();
        if (lowerMsg.includes('chart') || lowerMsg.includes('graph') || lowerMsg.includes('trend') || lowerMsg.includes('breakdown')) {
          responseMetadata.chartType = 'pie';
          responseMetadata.chartData = Object.entries(categorySpend).map(([cat, amt]) => ({ name: cat, value: amt }));
        }
      } catch (err) {
        console.warn('Gemini API call failed, falling back to local NLP engine:', err.message);
        // Fallback to local parsing
        const localResult = runLocalNLP(message, totalIncome, totalExpense, categorySpend, savingsGoals, budgets, transactions);
        aiResponseText = localResult.text;
        responseMetadata = localResult.metadata;
      }
    } else {
      // --- LOCAL NLP ENGINE FULFILLMENT ---
      const localResult = runLocalNLP(message, totalIncome, totalExpense, categorySpend, savingsGoals, budgets, transactions);
      aiResponseText = localResult.text;
      responseMetadata = localResult.metadata;
    }

    // 4. Save response to database
    chat.messages.push({ 
      role: 'model', 
      content: aiResponseText,
      metadata: responseMetadata,
    });
    
    await chat.save();

    res.json({
      success: true,
      userMessage: message,
      aiResponse: aiResponseText,
      metadata: responseMetadata,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Clear chat logs
// @route   DELETE /api/chat
// @access  Private
export const clearChat = async (req, res, next) => {
  try {
    const userId = req.user._id;
    await ChatHistory.deleteOne({ userId });
    res.json({
      success: true,
      message: 'Chat history successfully reset!',
    });
  } catch (error) {
    next(error);
  }
};

// Local Rule-Based NLP Processor
function runLocalNLP(message, totalIncome, totalExpense, categorySpend, savingsGoals, budgets, transactions) {
  const query = message.toLowerCase();
  let text = '';
  const metadata = { chartType: null, chartData: [] };

  // Helper to format currency
  const fmt = (num) => `₹${Math.round(num)}`;

  // 1. QUERY SPENDING & EXPENSES
  if (query.includes('spend') || query.includes('expense') || query.includes('spent') || query.includes('cost') || query.includes('outflow')) {
    if (query.includes('biggest') || query.includes('highest') || query.includes('max') || query.includes('most')) {
      // Find biggest single expense and biggest category
      let maxTrans = null;
      let maxAmt = 0;
      transactions.forEach(t => {
        if (t.type === 'expense' && t.amount > maxAmt) {
          maxAmt = t.amount;
          maxTrans = t;
        }
      });

      let maxCat = 'None';
      let maxCatAmt = 0;
      Object.entries(categorySpend).forEach(([cat, amt]) => {
        if (amt > maxCatAmt) {
          maxCatAmt = amt;
          maxCat = cat;
        }
      });

      if (maxTrans) {
        text = `Your single largest expense was **${fmt(maxTrans.amount)}** for *"${maxTrans.description}"* in the **${maxTrans.category}** category.\n\nLooking at categories, your highest total outlay is in **${maxCat}** with **${fmt(maxCatAmt)}** spent this month.`;
        metadata.chartType = 'bar';
        metadata.chartData = [
          { name: 'Highest Category', amount: maxCatAmt },
          { name: 'Highest Transaction', amount: maxTrans.amount },
          { name: 'Total Expense', amount: totalExpense }
        ];
      } else {
        text = "I couldn't find any expenses recorded in your history. Go ahead and add some, and I'll find your biggest spends!";
      }
    } else {
      // General spending breakdown
      const categoriesCount = Object.keys(categorySpend).length;
      if (categoriesCount > 0) {
        text = `This month, you have spent a total of **${fmt(totalExpense)}** against an income of **${fmt(totalIncome)}**. \n\nHere is your category-wise spending breakdown:\n\n`;
        
        Object.entries(categorySpend).forEach(([cat, amt]) => {
          const pct = Math.round((amt / totalExpense) * 100);
          text += `* **${cat}**: ${fmt(amt)} (${pct}%)\n`;
        });

        text += `\nI have generated a live interactive **spending breakdown chart** for you below!`;
        metadata.chartType = 'pie';
        metadata.chartData = Object.entries(categorySpend).map(([cat, amt]) => ({ name: cat, value: amt }));
      } else {
        text = `You haven't recorded any expenses this month yet! Total Income: **${fmt(totalIncome)}** | Expenses: **${fmt(totalExpense)}**. Perfect starting clean sheet!`;
      }
    }
  } 
  
  // 2. QUERY BUDGETS
  else if (query.includes('budget') || query.includes('limit') || query.includes('cap')) {
    if (budgets.length > 0) {
      text = `Here is the status of your active category budgets:\n\n`;
      let alertCount = 0;

      budgets.forEach(b => {
        const spent = categorySpend[b.category] || 0;
        const pct = Math.round((spent / b.limit) * 100);
        const statusIcon = pct >= 100 ? '🔴 Overlimit' : pct >= 80 ? '🟡 Warning' : '🟢 Active';
        
        text += `* **${b.category}**: ${fmt(spent)} of ${fmt(b.limit)} (${pct}% used) - *${statusIcon}*\n`;
        if (pct >= 80) alertCount++;
      });

      if (alertCount > 0) {
        text += `\n⚠️ You are exceeding or close to exceeding ${alertCount} budget limits. We recommend prioritizing basic needs and deferring non-essential shopping.`;
      } else {
        text += `\n🌟 Brilliant! All your active categories are well within their budgets. Excellent financial self-discipline!`;
      }
      metadata.chartType = 'bar';
      metadata.chartData = budgets.map(b => ({
        name: b.category,
        Limit: b.limit,
        Spent: categorySpend[b.category] || 0,
      }));
    } else {
      text = "You don't have any budget limits set up for this month. Creating budgets is key to disciplined tracking. Navigate to the **Budget Planner** to create your first limit!";
    }
  } 
  
  // 3. QUERY SAVINGS & RECOMMENDATIONS
  else if (query.includes('save') || query.includes('recommend') || query.includes('invest') || query.includes('growth') || query.includes('advice')) {
    if (savingsGoals.length > 0) {
      text = `You are actively tracking **${savingsGoals.length} savings goals**:\n\n`;
      savingsGoals.forEach(g => {
        const pct = Math.round((g.currentAmount / g.targetAmount) * 100);
        text += `* **${g.title}**: ${fmt(g.currentAmount)} saved of ${fmt(g.targetAmount)} (${pct}% completed) - Target: ${new Date(g.deadline).toLocaleDateString()}\n`;
      });

      text += `\n💡 **AI Pro Tips to Save More:**\n`;
      if (totalExpense > totalIncome * 0.8) {
        text += `1. **High Inflow Burn Rate**: You are saving less than 20% of your earnings. Try setting up an automatic recurring sweep of 15% on payday.\n`;
      } else {
        text += `1. **Healthy Surplus**: You are saving a healthy surplus. Consider moving funds to high-yield mutual funds or SIPs to make it grow.\n`;
      }
      
      const foodSpent = categorySpend['Food'] || 0;
      if (foodSpent > 4000) {
        text += `2. **Food Optimization**: You spent ${fmt(foodSpent)} on Food this month. Trimming food delivery apps by just 25% will redirect an estimated ${fmt(foodSpent * 0.25)} to your goals!\n`;
      } else {
        text += `2. **Subscription Sweep**: Auditing and pausing unused streaming entertainment services can save ₹500 - ₹1,000 monthly.\n`;
      }
    } else {
      text = `Here is our professional **Savings Advice (50/30/20 Rule)**:\n\n` +
             `* **50% Essentials**: Dedicate to Rent, Bills, Utilities, Healthcare.\n` +
             `* **30% Lifestyle**: Dedicate to Dining, Shopping, Travel, Entertainment.\n` +
             `* **20% Financial Growth**: Direct to Savings Goals, Emergency Fund, Stocks.\n\n` +
             `Currently, your net monthly surplus is **${fmt(netSavings)}**. I recommend creating a specific Savings Goal (e.g. "Emergency Fund") right now, and I will help you simulate exact schedules!`;
    }
  } 
  
  // 4. TRENDS & VISUAL COMPARISONS
  else if (query.includes('trend') || query.includes('chart') || query.includes('graph') || query.includes('history')) {
    text = `Sure, here is your month-to-date spending vs. earnings comparison. \n\n` +
           `* **Total Earnings**: ${fmt(totalIncome)}\n` +
           `* **Total Expenses**: ${fmt(totalExpense)}\n` +
           `* **Current Net Surplus**: ${fmt(netSavings)} (${totalIncome > 0 ? Math.round((netSavings / totalIncome) * 100) : 0}% savings rate)\n\n` +
           `I have rendered a comparative interactive **Income vs. Expenses chart** below. Use this to audit monthly surplus margins.`;
    
    metadata.chartType = 'bar';
    metadata.chartData = [
      { name: 'Income', amount: totalIncome },
      { name: 'Expenses', amount: totalExpense }
    ];
  } 
  
  // 5. GREETING & FALLBACK
  else {
    text = `Hello! I parsed your query: *"${message}"*.\n\nI am your NLP Finance Assistant and I can execute specific commands! Ask me: \n\n` +
           `1. *"How much did I spend this month?"* (Pie Chart summary)\n` +
           `2. *"Show my active budget limits"* (Limits warning meters)\n` +
           `3. *"What is my biggest single expense?"* (Singular audit analysis)\n` +
           `4. *"How can I save more money?"* (Savings & investment recommendations)`;
  }

  return { text, metadata };
}
