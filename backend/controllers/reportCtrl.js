import Transaction from '../models/Transaction.js';
import Budget from '../models/Budget.js';
import SavingsGoal from '../models/SavingsGoal.js';
import PDFDocument from 'pdfkit';
import ExcelJS from 'exceljs';

// @desc    Calculate user's Financial Health Score and insights
// @route   GET /api/reports/health-score
// @access  Private
export const getFinancialHealthScore = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const now = new Date();
    const month = now.getMonth() + 1;
    const year = now.getFullYear();

    // 1. Fetch data
    const transactions = await Transaction.find({ userId });
    const budgets = await Budget.find({ userId, month, year });
    const savingsGoals = await SavingsGoal.find({ userId });

    // Calculate current month income vs expenses
    let currentIncome = 0;
    let currentExpense = 0;
    const categorySpend = {};

    transactions.forEach(t => {
      const tDate = new Date(t.date);
      if (tDate.getMonth() + 1 === month && tDate.getFullYear() === year) {
        if (t.type === 'income') currentIncome += t.amount;
        else {
          currentExpense += t.amount;
          categorySpend[t.category] = (categorySpend[t.category] || 0) + t.amount;
        }
      }
    });

    // 2. FORMULA COMPILATION
    // Factor A: Savings Rate / Burn Rate (40 points)
    let factorAScore = 10;
    let savingsRate = 0;
    if (currentIncome > 0) {
      const savings = currentIncome - currentExpense;
      savingsRate = (savings / currentIncome) * 100;
      
      if (savingsRate >= 30) factorAScore = 40;
      else if (savingsRate >= 20) factorAScore = 32;
      else if (savingsRate >= 10) factorAScore = 24;
      else if (savingsRate >= 0) factorAScore = 15;
    }

    // Factor B: Budget Adherence (30 points)
    let factorBScore = 30; // Start max
    let budgetsChecked = budgets.length;
    let budgetsExceeded = 0;

    if (budgetsChecked > 0) {
      budgets.forEach(b => {
        const spent = categorySpend[b.category] || 0;
        if (spent > b.limit) {
          budgetsExceeded++;
        }
      });

      if (budgetsExceeded > 0) {
        const exceedRatio = budgetsExceeded / budgetsChecked;
        factorBScore = Math.max(5, Math.round(30 - (exceedRatio * 25)));
      }
    } else {
      factorBScore = 15; // default neutral if no budgets configured
    }

    // Factor C: Savings Goals setup and consistency (30 points)
    let factorCScore = 10;
    if (savingsGoals.length > 0) {
      const achievedCount = savingsGoals.filter(g => g.status === 'achieved').length;
      if (achievedCount > 0) factorCScore = 30;
      else factorCScore = 25; // Active trackers
    }

    const healthScore = factorAScore + factorBScore + factorCScore;

    // Get rating levels
    let rating = 'Fair';
    let ratingColor = '#fbbf24'; // Yellow
    let ratingAdvice = '';
    
    if (healthScore >= 80) {
      rating = 'Excellent';
      ratingColor = '#10b981'; // Green
      ratingAdvice = 'Outstanding wealth control! You are saving a healthy portion of income, keeping budgets intact, and tracking goals. Automating a percentage into direct investments will supercharge your financial freedom.';
    } else if (healthScore >= 60) {
      rating = 'Good';
      ratingColor = '#3b82f6'; // Blue
      ratingAdvice = 'Solid financial shape. Your savings margin is constructive, but check your active budget alerts. Streamlining secondary shopping will push you into the Excellent tier.';
    } else {
      rating = 'Needs Attention';
      ratingColor = '#ef4444'; // Red
      ratingAdvice = 'Your cash burn rate is high. Review your transactions and set up category budgets. Trimming food delivery apps and entertainment subscriptions by 20% can recover vital margin.';
    }

    res.json({
      success: true,
      healthScore,
      rating,
      ratingColor,
      ratingAdvice,
      metrics: {
        savingsRate: Math.round(savingsRate),
        budgetsChecked,
        budgetsExceeded,
        activeSavingsGoals: savingsGoals.length,
      },
      breakdown: {
        savingsRateScore: factorAScore, // / 40
        budgetAdherenceScore: factorBScore, // / 30
        savingsGoalScore: factorCScore, // / 30
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get detailed report aggregations (weekly expenses & category breakdown)
// @route   GET /api/reports/analytics
// @access  Private
export const getReportsData = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const now = new Date();
    const month = now.getMonth() + 1;
    const year = now.getFullYear();

    const startOfMonth = new Date(year, month - 1, 1);
    const endOfMonth = new Date(year, month, 0, 23, 59, 59, 999);

    const transactions = await Transaction.find({
      userId,
      date: { $gte: startOfMonth, $lte: endOfMonth }
    });

    // 1. Calculate spending by Category
    const categoryAnalysis = {};
    let totalExpense = 0;
    let totalIncome = 0;

    transactions.forEach(t => {
      if (t.type === 'expense') {
        categoryAnalysis[t.category] = (categoryAnalysis[t.category] || 0) + t.amount;
        totalExpense += t.amount;
      } else {
        totalIncome += t.amount;
      }
    });

    const categoryData = Object.entries(categoryAnalysis).map(([name, value]) => ({
      name,
      value,
      percentage: totalExpense > 0 ? Math.round((value / totalExpense) * 100) : 0,
    }));

    // 2. Calculate Weekly spending breakdown (Weeks 1 to 4/5)
    const weeklyData = [
      { name: 'Week 1', amount: 0 },
      { name: 'Week 2', amount: 0 },
      { name: 'Week 3', amount: 0 },
      { name: 'Week 4', amount: 0 },
    ];

    transactions.forEach(t => {
      if (t.type === 'expense') {
        const day = new Date(t.date).getDate();
        if (day <= 7) weeklyData[0].amount += t.amount;
        else if (day <= 14) weeklyData[1].amount += t.amount;
        else if (day <= 21) weeklyData[2].amount += t.amount;
        else weeklyData[3].amount += t.amount;
      }
    });

    res.json({
      success: true,
      month,
      year,
      totalIncome,
      totalExpense,
      netSurplus: totalIncome - totalExpense,
      categoryBreakdown: categoryData,
      weeklyExpenses: weeklyData,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Export financial reports in PDF
// @route   GET /api/reports/export/pdf
// @access  Private
export const exportPDF = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const transactions = await Transaction.find({ userId }).sort({ date: -1 });

    const doc = new PDFDocument({ margin: 50 });

    // Stream directly to response
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=financial_report_${Date.now()}.pdf`);
    doc.pipe(res);

    // --- PDF HEADERS & DESIGN ---
    // Background gradient or top color bar
    doc.rect(0, 0, doc.page.width, 15).fill('#0f172a'); // Slate header bar

    // Logo / Title
    doc.fillColor('#0f172a').fontSize(22).font('Helvetica-Bold').text('GEONIXA FINANCE ASSISTANT', 50, 40);
    doc.fontSize(10).font('Helvetica').fillColor('#64748b').text('AI-Powered Financial Insights Report', 50, 65);
    doc.text(`Generated Date: ${new Date().toLocaleString()}`, 50, 80);
    doc.text(`User: ${req.user.name} (${req.user.email})`, 50, 95);

    // Draw horizontal separator rule
    doc.moveTo(50, 115).lineTo(doc.page.width - 50, 115).stroke('#e2e8f0');

    // Aggregate statistics
    let totalIncome = 0;
    let totalExpense = 0;
    const catSum = {};
    
    transactions.forEach(t => {
      if (t.type === 'income') totalIncome += t.amount;
      else {
        totalExpense += t.amount;
        catSum[t.category] = (catSum[t.category] || 0) + t.amount;
      }
    });

    // Drawing Stats Grid
    doc.rect(50, 130, doc.page.width - 100, 60).fill('#f8fafc');
    doc.strokeColor('#e2e8f0').stroke();
    
    doc.fillColor('#0284c7').fontSize(14).font('Helvetica-Bold').text(`Total Income`, 75, 142);
    doc.fillColor('#0f172a').fontSize(16).text(`Rs. ${totalIncome.toLocaleString()}`, 75, 160);

    doc.fillColor('#ef4444').fontSize(14).text(`Total Expenses`, doc.page.width / 2 - 20, 142);
    doc.fillColor('#0f172a').fontSize(16).text(`Rs. ${totalExpense.toLocaleString()}`, doc.page.width / 2 - 20, 160);

    const marginVal = totalIncome - totalExpense;
    doc.fillColor(marginVal >= 0 ? '#10b981' : '#f97316').fontSize(14).text(`Net Margin`, doc.page.width - 180, 142);
    doc.fillColor('#0f172a').fontSize(16).text(`Rs. ${marginVal.toLocaleString()}`, doc.page.width - 180, 160);

    // Categories Distribution Title
    doc.fillColor('#0f172a').fontSize(14).font('Helvetica-Bold').text('Spending Category Outlays', 50, 210);
    doc.moveTo(50, 225).lineTo(doc.page.width - 50, 225).stroke('#f1f5f9');

    let yOffset = 235;
    Object.entries(catSum).forEach(([cat, amt]) => {
      if (yOffset > doc.page.height - 80) {
        doc.addPage();
        yOffset = 50;
      }
      doc.fillColor('#334155').fontSize(11).font('Helvetica').text(`${cat}`, 50, yOffset);
      const pct = totalExpense > 0 ? Math.round((amt / totalExpense) * 100) : 0;
      doc.fillColor('#0f172a').font('Helvetica-Bold').text(`Rs. ${amt.toLocaleString()} (${pct}%)`, 200, yOffset);
      yOffset += 18;
    });

    // Recent Transactions Table Title
    yOffset += 15;
    doc.fillColor('#0f172a').fontSize(14).font('Helvetica-Bold').text('Audit Transaction Log', 50, yOffset);
    doc.moveTo(50, yOffset + 15).lineTo(doc.page.width - 50, yOffset + 15).stroke('#f1f5f9');
    
    yOffset += 25;
    // Table Headers
    doc.fillColor('#475569').fontSize(10).font('Helvetica-Bold').text('Date', 50, yOffset);
    doc.text('Description', 140, yOffset);
    doc.text('Category', doc.page.width - 230, yOffset);
    doc.text('Type', doc.page.width - 140, yOffset);
    doc.text('Amount', doc.page.width - 95, yOffset);
    doc.moveTo(50, yOffset + 12).lineTo(doc.page.width - 50, yOffset + 12).stroke('#cbd5e1');

    yOffset += 18;
    transactions.slice(0, 40).forEach(t => { // Export top 40 transactions in PDF
      if (yOffset > doc.page.height - 60) {
        doc.addPage();
        yOffset = 50;
        // Reprint table headers on new page
        doc.fillColor('#475569').fontSize(10).font('Helvetica-Bold').text('Date', 50, yOffset);
        doc.text('Description', 140, yOffset);
        doc.text('Category', doc.page.width - 230, yOffset);
        doc.text('Type', doc.page.width - 140, yOffset);
        doc.text('Amount', doc.page.width - 95, yOffset);
        doc.moveTo(50, yOffset + 12).lineTo(doc.page.width - 50, yOffset + 12).stroke('#cbd5e1');
        yOffset += 18;
      }

      doc.fillColor('#334155').fontSize(9).font('Helvetica').text(new Date(t.date).toLocaleDateString(), 50, yOffset);
      doc.text(t.description.length > 25 ? t.description.substring(0, 23) + '..' : t.description, 140, yOffset);
      doc.text(t.category, doc.page.width - 230, yOffset);
      
      const isInc = t.type === 'income';
      doc.fillColor(isInc ? '#10b981' : '#64748b').text(t.type.toUpperCase(), doc.page.width - 140, yOffset);
      doc.fillColor('#0f172a').font('Helvetica-Bold').text(`Rs. ${t.amount.toLocaleString()}`, doc.page.width - 95, yOffset);
      
      yOffset += 16;
    });

    doc.end();
  } catch (error) {
    next(error);
  }
};

// @desc    Export financial reports in Excel
// @route   GET /api/reports/export/excel
// @access  Private
export const exportExcel = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const transactions = await Transaction.find({ userId }).sort({ date: -1 });

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Transactions Logs');

    // Define columns
    worksheet.columns = [
      { header: 'ID', key: 'id', width: 25 },
      { header: 'Date', key: 'date', width: 15 },
      { header: 'Type', key: 'type', width: 12 },
      { header: 'Category', key: 'category', width: 15 },
      { header: 'Description', key: 'description', width: 30 },
      { header: 'Amount (Rs.)', key: 'amount', width: 18 },
      { header: 'Bank Synced', key: 'bankSynced', width: 12 },
    ];

    // Format headers with styling
    worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFF' }, size: 11 };
    worksheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: '0F172A' } // Dark Navy
    };
    worksheet.getRow(1).alignment = { vertical: 'middle', horizontal: 'left' };

    // Fill data
    transactions.forEach(t => {
      worksheet.addRow({
        id: t._id.toString(),
        date: new Date(t.date).toLocaleDateString(),
        type: t.type.toUpperCase(),
        category: t.category,
        description: t.description,
        amount: t.amount,
        bankSynced: t.isBankSynced ? 'YES' : 'NO',
      });
    });

    // Formatting currency cells and colorizing types
    worksheet.eachRow((row, rowNumber) => {
      if (rowNumber > 1) {
        const typeCell = row.getCell('type');
        const amtCell = row.getCell('amount');
        
        amtCell.numFmt = 'Rs. #,##0.00';
        
        if (typeCell.value === 'INCOME') {
          typeCell.font = { color: { argb: '10B981' }, bold: true };
        } else {
          typeCell.font = { color: { argb: 'EF4444' }, bold: true };
        }
      }
    });

    // Add aggregate statistics on worksheet 2
    const summarySheet = workbook.addWorksheet('Financial Summary');
    summarySheet.columns = [
      { header: 'Metric', key: 'metric', width: 25 },
      { header: 'Value', key: 'value', width: 20 },
    ];

    summarySheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFF' } };
    summarySheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: '0384C7' }
    };

    let totalIncome = 0;
    let totalExpense = 0;
    const catSum = {};

    transactions.forEach(t => {
      if (t.type === 'income') totalIncome += t.amount;
      else {
        totalExpense += t.amount;
        catSum[t.category] = (catSum[t.category] || 0) + t.amount;
      }
    });

    summarySheet.addRow({ metric: 'Total Income', value: totalIncome });
    summarySheet.addRow({ metric: 'Total Expenses', value: totalExpense });
    summarySheet.addRow({ metric: 'Net Margin', value: totalIncome - totalExpense });
    summarySheet.addRow({ metric: '', value: '' });
    summarySheet.addRow({ metric: 'SPENDING BY CATEGORY', value: '' });

    Object.entries(catSum).forEach(([cat, amt]) => {
      summarySheet.addRow({ metric: cat, value: amt });
    });

    summarySheet.getCell('B2').numFmt = 'Rs. #,##0.00';
    summarySheet.getCell('B3').numFmt = 'Rs. #,##0.00';
    summarySheet.getCell('B4').numFmt = 'Rs. #,##0.00';

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename=financial_summary_${Date.now()}.xlsx`);

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    next(error);
  }
};
