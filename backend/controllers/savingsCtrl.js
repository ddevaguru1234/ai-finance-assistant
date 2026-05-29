import SavingsGoal from '../models/SavingsGoal.js';
import Transaction from '../models/Transaction.js';

// @desc    Get user savings goals & progress
// @route   GET /api/savings
// @access  Private
export const getSavingsGoals = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const goals = await SavingsGoal.find({ userId });
    
    // Auto update status if goal achieved
    const updatedGoals = await Promise.all(goals.map(async (goal) => {
      if (goal.currentAmount >= goal.targetAmount && goal.status !== 'achieved') {
        goal.status = 'achieved';
        await goal.save();
      }
      return goal;
    }));

    res.json({
      success: true,
      count: updatedGoals.length,
      goals: updatedGoals,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add a new savings goal
// @route   POST /api/savings
// @access  Private
export const addSavingsGoal = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { title, targetAmount, currentAmount, deadline } = req.body;

    if (!title || !targetAmount || !deadline) {
      res.status(400);
      throw new Error('Please fill in required fields (title, targetAmount, deadline)');
    }

    const goal = await SavingsGoal.create({
      userId,
      title,
      targetAmount,
      currentAmount: currentAmount || 0,
      deadline,
      status: (currentAmount || 0) >= targetAmount ? 'achieved' : 'active',
    });

    res.status(201).json({
      success: true,
      message: 'Savings goal created successfully!',
      goal,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update savings goal (depositing money or updating terms)
// @route   PUT /api/savings/:id
// @access  Private
export const updateSavingsGoal = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const goalId = req.params.id;
    const { title, targetAmount, currentAmount, deadline, depositAmount, status } = req.body;

    const goal = await SavingsGoal.findOne({ _id: goalId, userId });
    if (!goal) {
      res.status(404);
      throw new Error('Savings goal not found or unauthorized');
    }

    goal.title = title || goal.title;
    goal.targetAmount = targetAmount !== undefined ? targetAmount : goal.targetAmount;
    goal.deadline = deadline || goal.deadline;
    goal.status = status || goal.status;

    if (currentAmount !== undefined) {
      goal.currentAmount = currentAmount;
    }

    if (depositAmount !== undefined && depositAmount > 0) {
      goal.currentAmount += parseFloat(depositAmount);
      
      // Save an expense record representing the savings deposit (optional/as an investment type)
      await Transaction.create({
        userId,
        amount: depositAmount,
        type: 'expense',
        category: 'Investment',
        description: `Deposit to savings goal: ${goal.title}`,
        date: new Date()
      });
    }

    if (goal.currentAmount >= goal.targetAmount) {
      goal.status = 'achieved';
    } else if (goal.currentAmount < goal.targetAmount && goal.status === 'achieved') {
      goal.status = 'active';
    }

    const updatedGoal = await goal.save();

    res.json({
      success: true,
      message: depositAmount ? `Successfully deposited ₹${depositAmount}!` : 'Savings goal updated!',
      goal: updatedGoal,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete savings goal
// @route   DELETE /api/savings/:id
// @access  Private
export const deleteSavingsGoal = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const goalId = req.params.id;

    const goal = await SavingsGoal.findOne({ _id: goalId, userId });
    if (!goal) {
      res.status(404);
      throw new Error('Savings goal not found or unauthorized');
    }

    await goal.deleteOne();

    res.json({
      success: true,
      message: 'Savings goal deleted successfully!',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    What-if Simulation Engine for Savings Goals
// @route   POST /api/savings/simulate
// @access  Private
export const simulateSavings = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { 
      goalId, 
      dailySavings, 
      monthlySavings, 
      trimCategory, 
      trimPercent 
    } = req.body;

    if (!goalId) {
      res.status(400);
      throw new Error('Goal ID is required for simulation');
    }

    const goal = await SavingsGoal.findOne({ _id: goalId, userId });
    if (!goal) {
      res.status(404);
      throw new Error('Savings goal not found');
    }

    const remaining = goal.targetAmount - goal.currentAmount;
    if (remaining <= 0) {
      return res.json({
        success: true,
        message: 'Goal already achieved!',
        remaining: 0,
        timeframeMonths: 0,
        projection: [],
      });
    }

    let dynamicMonthlyContribution = 0;
    let strategyDescription = '';

    if (dailySavings && dailySavings > 0) {
      dynamicMonthlyContribution = dailySavings * 30.43; // Average days per month
      strategyDescription = `saving ₹${dailySavings} daily (equivalent to ₹${Math.round(dynamicMonthlyContribution)}/month)`;
    } else if (monthlySavings && monthlySavings > 0) {
      dynamicMonthlyContribution = monthlySavings;
      strategyDescription = `saving ₹${monthlySavings} monthly`;
    } else if (trimCategory && trimPercent && trimPercent > 0) {
      // Calculate user's average spending in the specified category over the past 30 days
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const recentExpenses = await Transaction.find({
        userId,
        category: trimCategory,
        type: 'expense',
        date: { $gte: thirtyDaysAgo }
      });

      const totalTrimCategorySpent = recentExpenses.reduce((sum, r) => sum + r.amount, 0);
      const monthlySaved = totalTrimCategorySpent * (trimPercent / 100);
      
      dynamicMonthlyContribution = monthlySaved > 0 ? monthlySaved : 1000; // fallback default
      strategyDescription = `trimming ${trimCategory} expenses by ${trimPercent}% (saving ~₹${Math.round(dynamicMonthlyContribution)}/month)`;
    } else {
      // Default baseline contribution if user provides no inputs
      dynamicMonthlyContribution = 2000;
      strategyDescription = 'saving our baseline contribution of ₹2,000 monthly';
    }

    // Calculate projected months & dates
    const projectedMonths = remaining / dynamicMonthlyContribution;
    const monthsRounded = Math.ceil(projectedMonths);
    const timelineWeeks = Math.ceil((remaining / (dynamicMonthlyContribution / 4.34)));

    // Generate month-by-month projection array
    const projection = [];
    let cumulativeSaved = goal.currentAmount;
    
    // Add point 0 (now)
    projection.push({
      monthLabel: 'Current',
      savedAmount: Math.round(cumulativeSaved),
      percentAchieved: Math.round((cumulativeSaved / goal.targetAmount) * 100),
    });

    const projectionHorizon = Math.max(6, Math.min(36, monthsRounded)); // cap horizon between 6 and 36 months for display
    
    for (let i = 1; i <= projectionHorizon; i++) {
      cumulativeSaved += dynamicMonthlyContribution;
      if (cumulativeSaved > goal.targetAmount) cumulativeSaved = goal.targetAmount;
      
      projection.push({
        monthLabel: `Month ${i}`,
        savedAmount: Math.round(cumulativeSaved),
        percentAchieved: Math.round((cumulativeSaved / goal.targetAmount) * 100),
      });

      if (cumulativeSaved >= goal.targetAmount && i >= monthsRounded) {
        break; // Stop once we hit the target limit
      }
    }

    // Calculate deadline feasibility
    const daysToDeadline = Math.ceil((new Date(goal.deadline) - new Date()) / (1000 * 60 * 60 * 24));
    const monthsToDeadline = daysToDeadline / 30.43;
    const isFeasible = projectedMonths <= monthsToDeadline;

    res.json({
      success: true,
      goalTitle: goal.title,
      targetAmount: goal.targetAmount,
      currentAmount: goal.currentAmount,
      remainingAmount: remaining,
      estimatedMonths: parseFloat(projectedMonths.toFixed(1)),
      estimatedWeeks: timelineWeeks,
      isFeasible,
      monthsToDeadline: parseFloat(monthsToDeadline.toFixed(1)),
      recommendedMonthlyContribution: Math.ceil(remaining / Math.max(1, monthsToDeadline)),
      strategyDescription,
      projection,
      insight: isFeasible 
        ? `Great news! Under this scenario of ${strategyDescription}, you will hit your goal of ₹${goal.targetAmount} in ${projectedMonths.toFixed(1)} months, which is ahead of your deadline by ${Math.max(0, (monthsToDeadline - projectedMonths)).toFixed(1)} months!`
        : `At your current savings rate, it will take ${projectedMonths.toFixed(1)} months to reach your goal. To hit your deadline on time, you will need to increase monthly savings from ₹${Math.round(dynamicMonthlyContribution)} to ₹${Math.round(remaining / Math.max(1, monthsToDeadline))} (an increase of ₹${Math.round((remaining / Math.max(1, monthsToDeadline)) - dynamicMonthlyContribution)}/month).`
    });
  } catch (error) {
    next(error);
  }
};
