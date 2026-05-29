import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { useTheme } from '../context/ThemeContext';
import API from '../services/api';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import { 
  Sparkles, 
  Sliders, 
  Trash2, 
  AlertTriangle,
  ArrowRight,
  TrendingDown,
  Percent,
  TrendingUp,
  X
} from 'lucide-react';

const BudgetPlanner = () => {
  const { darkMode } = useTheme();
  const { showToast } = useNotifications();

  // Sidebar Layout States
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  // Budgets & Recommendation feeds
  const [budgets, setBudgets] = useState([]);
  const [aiData, setAiData] = useState({
    currentMonthSpent: 0,
    prevMonthSpent: 0,
    comparisonPercent: 0,
    recommendations: [],
    predictedRisks: [],
  });

  // Modal forms state
  const [showLimitModal, setShowLimitModal] = useState(false);
  const [activeCategory, setActiveCategory] = useState('Food');
  const [limitValue, setLimitValue] = useState('');

  const categoriesList = ['Food', 'Shopping', 'Transport', 'Bills', 'Entertainment', 'Healthcare', 'Investment', 'Education', 'Others'];

  const fetchBudgetFeeds = async () => {
    setLoading(true);
    try {
      const budgetsRes = await API.get('/budgets');
      if (budgetsRes.data.success) {
        setBudgets(budgetsRes.data.budgets);
      }

      const recRes = await API.get('/budgets/recommendations');
      if (recRes.data.success) {
        setAiData({
          currentMonthSpent: recRes.data.currentMonthSpent,
          prevMonthSpent: recRes.data.prevMonthSpent,
          comparisonPercent: recRes.data.comparisonPercent,
          recommendations: recRes.data.recommendations,
          predictedRisks: recRes.data.predictedRisks,
        });
      }
    } catch (err) {
      console.error(err);
      showToast('Error syncing budget plans.', 'danger');
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchBudgetFeeds();
  }, []);

  // Set Category Limit Submit
  const handleLimitSubmit = async (e) => {
    e.preventDefault();
    if (!limitValue || isNaN(limitValue) || parseFloat(limitValue) < 0) {
      showToast('Please specify a valid limit limit.', 'warning');
      return;
    }

    try {
      const res = await API.post('/budgets', {
        category: activeCategory,
        limit: parseFloat(limitValue),
      });

      if (res.data.success) {
        showToast(`Successfully set ${activeCategory} budget limit!`, 'success');
        setShowLimitModal(false);
        setLimitValue('');
        fetchBudgetFeeds();
      }
    } catch (err) {
      showToast('Failed to set budget.', 'danger');
    }
  };

  // Delete Limit Entry
  const handleDeleteLimit = async (id, categoryName) => {
    if (!window.confirm(`Remove monthly budget cap for ${categoryName}?`)) return;

    try {
      const res = await API.delete(`/budgets/${id}`);
      if (res.data.success) {
        showToast(`Budget cap removed for ${categoryName}!`, 'success');
        fetchBudgetFeeds();
      }
    } catch (err) {
      showToast('Failed to delete budget cap.', 'danger');
    }
  };

  // Helper to calculate percentage
  const getPercent = (spent, limit) => {
    if (!limit || limit === 0) return 0;
    return Math.min(100, Math.round((spent / limit) * 100));
  };

  const getMeterColor = (pct) => {
    if (pct >= 100) return 'from-rose-600 to-red-500 shadow-[0_0_10px_rgba(239,68,68,0.3)] animate-pulse';
    if (pct >= 80) return 'from-amber-500 to-orange-400';
    return 'from-indigo-500 to-cyan-400';
  };

  // Filter budgets that have actual caps configured (limit > 0)
  const cappedBudgets = budgets.filter(b => b.limit > 0);
  const uncappedSpends = budgets.filter(b => b.limit === 0 && b.spent > 0);

  return (
    <div className={`min-h-screen flex flex-col font-sans transition-colors duration-300 ${
      darkMode ? 'bg-brand-darkBg text-slate-100' : 'bg-slate-50 text-slate-800'
    }`}>
      <Navbar onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} showMobileMenu={sidebarOpen} />

      <div className="flex flex-1">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        <main className="flex-1 p-4 sm:p-6 overflow-y-auto max-w-7xl mx-auto w-full flex flex-col gap-6">
          
          {/* Page header banner */}
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">AI Budget Planner</h2>
              <p className={`text-[10px] sm:text-xs mt-1 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                Establish healthy spending boundaries and review automatic MoM optimization proposals
              </p>
            </div>
            
            <button
              onClick={() => {
                setLimitValue('');
                setShowLimitModal(true);
              }}
              className="btn-accent-glow flex items-center gap-1.5 text-[10px] font-bold py-2.5"
            >
              <Sliders size={14} />
              <span>Allocate Cap</span>
            </button>
          </div>

          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center gap-2">
              <div className="w-8 h-8 rounded-full border-4 border-indigo-500/20 border-t-indigo-500 animate-spin"></div>
              <p className="text-[10px] text-slate-400 font-bold tracking-wide">Syncing boundaries...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Left Column: Configured Budgets Dashboard lists (Span 2) */}
              <div className="lg:col-span-2 flex flex-col gap-5">
                
                {/* Section A: Configured limits list */}
                <div className={`p-5 rounded-3xl border ${
                  darkMode ? 'bg-brand-cardDark/40 border-slate-800/80' : 'bg-white border-slate-200 shadow-sm'
                }`}>
                  <h3 className="font-extrabold text-sm border-b border-slate-500/10 pb-3 mb-4">
                    Active Category Budgets
                  </h3>

                  <div className="flex flex-col gap-4">
                    {cappedBudgets.length > 0 ? (
                      cappedBudgets.map((b) => {
                        const pct = getPercent(b.spent, b.limit);
                        return (
                          <div key={b._id} className="p-4 rounded-2xl border border-slate-800 bg-[#0a0e1a]/60 text-xs text-left">
                            <div className="flex justify-between items-center font-bold mb-1">
                              <span className="text-sm">{b.category}</span>
                              <div className="flex items-center gap-2">
                                <span className={`text-[10px] ${pct >= 100 ? 'text-rose-400' : pct >= 80 ? 'text-amber-400' : 'text-emerald-400'}`}>
                                  {pct}% Used
                                </span>
                                <button
                                  onClick={() => handleDeleteLimit(b._id, b.category)}
                                  className="p-1 rounded hover:bg-rose-500/10 text-slate-400 hover:text-rose-500 transition-colors"
                                  title="Delete Cap"
                                >
                                  <Trash2 size={12} />
                                </button>
                              </div>
                            </div>

                            {/* dynamic visual bar slider */}
                            <div className="w-full h-3 rounded-full bg-slate-800 my-2 overflow-hidden">
                              <div 
                                className={`h-full rounded-full bg-gradient-to-r ${getMeterColor(pct)}`}
                                style={{ width: `${pct}%` }}
                              ></div>
                            </div>

                            <div className="flex justify-between text-[10px] text-slate-500 font-medium">
                              <span>Spent: Rs. {b.spent.toLocaleString()}</span>
                              <span>Target limit: Rs. {b.limit.toLocaleString()}</span>
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <div className="py-12 text-center text-slate-500">
                        No budget thresholds configured. Get started by clicking **Allocate Cap**!
                      </div>
                    )}
                  </div>
                </div>

                {/* Section B: Unbudgeted spends list (spending in category but no budget set yet) */}
                {uncappedSpends.length > 0 && (
                  <div className={`p-5 rounded-3xl border border-dashed border-slate-700/50 ${
                    darkMode ? 'bg-slate-950/10' : 'bg-white'
                  }`}>
                    <h4 className="font-bold text-xs text-slate-400 flex items-center gap-2 mb-3">
                      <AlertTriangle size={14} className="text-amber-500" />
                      <span>Uncapped Spending Detected</span>
                    </h4>
                    <p className="text-[10px] text-slate-500 mb-3">
                      You are spending in the following categories but haven't allocated a safety budget cap. Assign caps to avoid overspending!
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
                      {uncappedSpends.map(u => (
                        <div 
                          key={u.category} 
                          onClick={() => {
                            setActiveCategory(u.category);
                            setLimitValue('');
                            setShowLimitModal(true);
                          }}
                          className="p-3 rounded-xl border border-slate-800 bg-[#0a0e1a]/40 hover:border-indigo-500/40 cursor-pointer flex justify-between items-center text-xs transition-all"
                        >
                          <span className="font-bold">{u.category}</span>
                          <div className="flex items-center gap-2">
                            <span className="font-extrabold text-amber-500">Spent: Rs. {u.spent.toLocaleString()}</span>
                            <ArrowRight size={12} className="text-slate-500" />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              </div>

              {/* Right Column: AI Budget Recommendations and Risks Predictions (Span 1) */}
              <div className="flex flex-col gap-6">
                
                {/* Comparison analytics box */}
                <div className={`p-4 rounded-3xl border flex items-center gap-4 ${
                  darkMode ? 'bg-indigo-950/20 border-indigo-500/20 text-indigo-300' : 'bg-indigo-50 border-indigo-100'
                }`}>
                  <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white shrink-0 shadow-md">
                    <Percent size={18} />
                  </div>
                  <div className="text-left text-xs">
                    <span className="font-bold block uppercase text-[9px] tracking-wider opacity-85">Month spending change</span>
                    <p className="text-[10px] opacity-75 mt-0.5 leading-relaxed">
                      You spent **Rs. {aiData.currentMonthSpent.toLocaleString()}** so far, which is{' '}
                      <strong className={aiData.comparisonPercent > 0 ? 'text-rose-400' : 'text-emerald-400'}>
                        {Math.abs(aiData.comparisonPercent)}% {aiData.comparisonPercent > 0 ? 'higher' : 'lower'}
                      </strong>{' '}
                      than last month (Rs. {aiData.prevMonthSpent.toLocaleString()}).
                    </p>
                  </div>
                </div>

                {/* AI Recommendations panel */}
                <div className={`p-5 rounded-3xl border flex flex-col gap-4 text-left ${
                  darkMode ? 'bg-brand-cardDark/40 border-slate-800/80 text-white backdrop-blur-md' : 'bg-white border-slate-200'
                }`}>
                  
                  <div className="flex items-center gap-1.5 border-b border-slate-500/10 pb-3 mb-1">
                    <Sparkles size={14} className="text-indigo-400 animate-pulse" />
                    <span className="font-bold text-xs">AI Optimization Engine</span>
                  </div>

                  <div className="flex flex-col gap-3 max-h-[350px] overflow-y-auto pr-1">
                    {aiData.recommendations.map((rec, index) => (
                      <div
                        key={index}
                        className={`p-3 rounded-xl border flex items-start gap-2.5 text-xs ${
                          rec.type === 'warning'
                            ? 'bg-rose-950/20 border-rose-500/20 text-rose-300'
                            : rec.type === 'success'
                            ? 'bg-emerald-950/20 border-emerald-500/20 text-emerald-300'
                            : 'bg-indigo-950/20 border-indigo-500/20 text-indigo-300'
                        }`}
                      >
                        <div className="mt-0.5 shrink-0">
                          {rec.type === 'warning' && <TrendingDown size={14} />}
                          {rec.type === 'success' && <TrendingUp size={14} />}
                        </div>
                        <div className="flex flex-col gap-0.5">
                          <span className="font-bold text-xs">{rec.title}</span>
                          <p className="text-[10px] leading-relaxed opacity-85 mt-1">{rec.message}</p>
                          {rec.savingPotential > 0 && (
                            <span className="text-[9px] text-indigo-400 font-extrabold mt-1">
                              💎 Save up to Rs. {rec.savingPotential}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                </div>

              </div>

            </div>
          )}

        </main>
      </div>

      {/* --- ALLOCATE LIMIT MODAL DIALOG --- */}
      {showLimitModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className={`w-full max-w-md p-6 rounded-3xl border shadow-2xl transition-all text-left ${
            darkMode ? 'bg-brand-cardDark text-white border-slate-800' : 'bg-white text-slate-800 border-slate-200'
          }`}>
            
            <div className="flex items-center justify-between border-b border-slate-500/10 pb-3 mb-4">
              <h3 className="font-extrabold text-sm">Allocate Category Cap</h3>
              <button onClick={() => setShowLimitModal(false)} className="p-1.5 rounded-lg hover:bg-slate-500/10 text-slate-400">
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleLimitSubmit} className="flex flex-col gap-4">
              
              {/* Category Selector */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[9px] font-bold uppercase tracking-widest text-slate-400">Select Category</label>
                <select
                  value={activeCategory}
                  onChange={(e) => setActiveCategory(e.target.value)}
                  className={`px-3 py-2 rounded-xl text-xs border focus:outline-none ${
                    darkMode ? 'bg-slate-950/60 border-slate-800 text-white' : 'bg-slate-100 border-slate-200'
                  }`}
                >
                  {categoriesList.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              {/* Limit input */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[9px] font-bold uppercase tracking-widest text-slate-400">Monthly Cap Limit (Rs.)</label>
                <input
                  type="number"
                  placeholder="e.g. 5000"
                  value={limitValue}
                  onChange={(e) => setLimitValue(e.target.value)}
                  className={`px-3 py-2 rounded-xl text-xs border focus:outline-none ${
                    darkMode ? 'bg-slate-950/60 border-slate-800 text-white' : 'bg-slate-100 border-slate-200'
                  }`}
                />
              </div>

              <button type="submit" className="btn-primary-glow text-xs py-2.5 mt-2 flex items-center justify-center gap-1.5">
                <span>Save Limits Cap</span>
              </button>

            </form>

          </div>
        </div>
      )}

    </div>
  );
};

export default BudgetPlanner;
