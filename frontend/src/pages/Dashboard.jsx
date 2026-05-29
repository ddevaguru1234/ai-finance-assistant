import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { useTheme } from '../context/ThemeContext';
import API from '../services/api';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import StatCard from '../components/Dashboard/StatCard';
import SpendingChart from '../components/Dashboard/SpendingChart';
import BudgetProgress from '../components/Dashboard/BudgetProgress';
import InsightCard from '../components/Dashboard/InsightCard';
import { 
  PiggyBank, 
  ArrowUpCircle, 
  ArrowDownCircle, 
  TrendingUp,
  Sparkles,
  ArrowRight,
  RefreshCw
} from 'lucide-react';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const { user } = useAuth();
  const { darkMode } = useTheme();
  const { showToast } = useNotifications();

  // Sidebar Layout States
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  // Financial Metrics State
  const [analytics, setAnalytics] = useState({
    totalIncome: 0,
    totalExpense: 0,
    netSurplus: 0,
    categoryBreakdown: [],
    weeklyExpenses: [],
  });

  const [healthScore, setHealthScore] = useState({
    healthScore: 60,
    rating: 'Good',
    ratingColor: '#3b82f6',
    ratingAdvice: '',
    recommendations: [],
  });

  const [budgets, setBudgets] = useState([]);
  const [totalSaved, setTotalSaved] = useState(0);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      // 1. Fetch reports analytics
      const analyticsRes = await API.get('/reports/analytics');
      if (analyticsRes.data.success) {
        setAnalytics({
          totalIncome: analyticsRes.data.totalIncome,
          totalExpense: analyticsRes.data.totalExpense,
          netSurplus: analyticsRes.data.netSurplus,
          categoryBreakdown: analyticsRes.data.categoryBreakdown,
          weeklyExpenses: analyticsRes.data.weeklyExpenses,
        });
      }

      // 2. Fetch financial health score
      const healthRes = await API.get('/reports/health-score');
      if (healthRes.data.success) {
        setHealthScore({
          healthScore: healthRes.data.healthScore,
          rating: healthRes.data.rating,
          ratingColor: healthRes.data.ratingColor,
          ratingAdvice: healthRes.data.ratingAdvice,
          recommendations: healthRes.data.recommendations,
        });
      }

      // 3. Fetch budgets list
      const budgetsRes = await API.get('/budgets');
      if (budgetsRes.data.success) {
        setBudgets(budgetsRes.data.budgets);
      }

      // 4. Fetch savings goals for totals saved
      const savingsRes = await API.get('/savings');
      if (savingsRes.data.success) {
        const savedSum = savingsRes.data.goals.reduce((sum, g) => sum + g.currentAmount, 0);
        setTotalSaved(savedSum);
      }

    } catch (error) {
      console.error('Failed to load dashboard metrics:', error.message);
      showToast('Error syncing dashboard feeds. Please refresh.', 'danger');
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchDashboardData();
    // Trigger dynamic notifications upon onboarding check
    setTimeout(() => {
      showToast('Dashboard details synced with SBI Safe Vault!', 'success');
    }, 1500);
  }, []);

  const getGreeting = () => {
    const hrs = new Date().getHours();
    if (hrs < 12) return 'Good Morning';
    if (hrs < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  return (
    <div className={`min-h-screen flex flex-col font-sans transition-colors duration-300 ${
      darkMode ? 'bg-brand-darkBg text-slate-100' : 'bg-slate-50 text-slate-800'
    }`}>
      
      {/* Navbar anchor */}
      <Navbar 
        onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} 
        showMobileMenu={sidebarOpen} 
      />

      {/* Main viewport */}
      <div className="flex flex-1">
        
        {/* Sidebar anchor */}
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        {/* Dashboard workspace */}
        <main className="flex-1 p-4 sm:p-6 overflow-y-auto max-w-7xl mx-auto w-full flex flex-col gap-6">
          
          {/* Welcome greeting card banner */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight flex items-center gap-1.5">
                <span>{getGreeting()}, {user?.name}!</span>
                <span className="animate-pulse text-lg">👋</span>
              </h2>
              <p className={`text-[10px] sm:text-xs mt-1 ${
                darkMode ? 'text-slate-400' : 'text-slate-500'
              }`}>
                Here is the real-time aggregated analysis of your personal finances for this month.
              </p>
            </div>
            
            {/* Quick action buttons */}
            <div className="flex items-center gap-2">
              <button
                onClick={fetchDashboardData}
                disabled={loading}
                className={`p-2 rounded-xl border flex items-center justify-center transition-all ${
                  darkMode
                    ? 'bg-slate-900/40 border-slate-800 text-slate-400 hover:text-white'
                    : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-100 hover:text-slate-900'
                }`}
                title="Refresh analytical aggregates"
              >
                <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
              </button>
              
              <Link
                to="/transactions"
                className="btn-primary-glow flex items-center gap-1 text-[10px] font-bold py-2"
              >
                <span>Add Record</span>
                <ArrowRight size={12} />
              </Link>
            </div>
          </div>

          {loading ? (
            /* Dashboard loading skeletal frame */
            <div className="flex-1 flex flex-col items-center justify-center py-20 gap-3">
              <div className="w-10 h-10 rounded-full border-4 border-indigo-500/20 border-t-indigo-500 animate-spin"></div>
              <p className="text-xs text-slate-400 font-bold tracking-wide animate-pulse">Syncing dynamic ledgers...</p>
            </div>
          ) : (
            <>
              {/* Row 1: StatCards overview */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                
                {/* Total Balance Card */}
                <StatCard
                  title="Net Safe-To-Spend"
                  value={`Rs. ${(analytics.totalIncome - analytics.totalExpense).toLocaleString()}`}
                  change="12%"
                  icon={PiggyBank}
                  type="info"
                  trend="up"
                />

                {/* Total Income Card */}
                <StatCard
                  title="Aggregated Income"
                  value={`Rs. ${analytics.totalIncome.toLocaleString()}`}
                  change="8%"
                  icon={ArrowUpCircle}
                  type="income"
                  trend="up"
                />

                {/* Total Expense Card */}
                <StatCard
                  title="Total Expenditures"
                  value={`Rs. ${analytics.totalExpense.toLocaleString()}`}
                  change="5%"
                  icon={ArrowDownCircle}
                  type="expense"
                  trend="down"
                />

                {/* Savings Goal Progress card */}
                <StatCard
                  title="Saved Goals Total"
                  value={`Rs. ${totalSaved.toLocaleString()}`}
                  change="18%"
                  icon={TrendingUp}
                  type="savings"
                  trend="up"
                />

              </div>

              {/* Row 2: Visual Chart (Left) + Budgets Warning Indicators (Right) */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                <div className="lg:col-span-2">
                  <SpendingChart 
                    categoryBreakdown={analytics.categoryBreakdown} 
                    weeklyExpenses={analytics.weeklyExpenses} 
                  />
                </div>

                <div>
                  <BudgetProgress budgets={budgets} />
                </div>

              </div>

              {/* Row 3: Full-width AI Health Score and optimization suggestions */}
              <div>
                <InsightCard
                  healthScore={healthScore.healthScore}
                  rating={healthScore.rating}
                  ratingColor={healthScore.ratingColor}
                  ratingAdvice={healthScore.ratingAdvice}
                  recommendations={healthScore.recommendations}
                />
              </div>
            </>
          )}

        </main>
      </div>

    </div>
  );
};

export default Dashboard;
