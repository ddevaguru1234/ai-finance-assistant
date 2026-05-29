import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { useTheme } from '../context/ThemeContext';
import API from '../services/api';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid 
} from 'recharts';
import { 
  Sparkles, 
  Target, 
  Plus, 
  TrendingUp, 
  Coins, 
  Calendar,
  CheckCircle,
  HelpCircle,
  X
} from 'lucide-react';

const SavingsRecommendation = () => {
  const { darkMode } = useTheme();
  const { showToast } = useNotifications();

  // Sidebar Layout States
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [goals, setGoals] = useState([]);

  // Form states
  const [showAddGoalModal, setShowAddGoalModal] = useState(false);
  const [showDepositModal, setShowDepositModal] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState(null);

  // New Goal Fields
  const [title, setTitle] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [deadline, setDeadline] = useState('');
  const [initialAmount, setInitialAmount] = useState('');

  // Deposit Fields
  const [depositAmount, setDepositAmount] = useState('');

  // --- WHAT-IF SIMULATOR STATE ---
  const [activeSimGoal, setActiveSimGoal] = useState(null);
  const [simMode, setSimMode] = useState('daily'); // 'daily', 'monthly', or 'trim'
  const [dailySavings, setDailySavings] = useState(200);
  const [monthlySavings, setMonthlySavings] = useState(3000);
  const [trimCategory, setTrimCategory] = useState('Shopping');
  const [trimPercent, setTrimPercent] = useState(30);

  const [simulationResults, setSimulationResults] = useState({
    remainingAmount: 0,
    estimatedMonths: 0,
    estimatedWeeks: 0,
    isFeasible: true,
    monthsToDeadline: 0,
    recommendedMonthlyContribution: 0,
    strategyDescription: '',
    projection: [],
    insight: '',
  });

  const categoriesList = ['Food', 'Shopping', 'Transport', 'Bills', 'Entertainment', 'Others'];

  const fetchGoals = async () => {
    setLoading(true);
    try {
      const res = await API.get('/savings');
      if (res.data.success) {
        setGoals(res.data.goals);
        if (res.data.goals.length > 0 && !activeSimGoal) {
          // Default first active goal for simulation
          const firstActive = res.data.goals.find(g => g.status === 'active') || res.data.goals[0];
          setActiveSimGoal(firstActive);
        }
      }
    } catch (err) {
      console.error(err);
      showToast('Error syncing savings goals.', 'danger');
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchGoals();
  }, []);

  // Run What-If Simulation
  const runSimulation = async () => {
    if (!activeSimGoal) return;

    try {
      const params = {
        goalId: activeSimGoal._id,
      };

      if (simMode === 'daily') {
        params.dailySavings = parseFloat(dailySavings);
      } else if (simMode === 'monthly') {
        params.monthlySavings = parseFloat(monthlySavings);
      } else {
        params.trimCategory = trimCategory;
        params.trimPercent = parseFloat(trimPercent);
      }

      const res = await API.post('/savings/simulate', params);
      if (res.data.success) {
        setSimulationResults(res.data);
      }
    } catch (err) {
      console.error(err);
      showToast('Simulation calculation failed.', 'danger');
    }
  };

  // Rerun simulation whenever strategy triggers change
  useEffect(() => {
    if (activeSimGoal) {
      runSimulation();
    }
  }, [activeSimGoal, simMode, dailySavings, monthlySavings, trimCategory, trimPercent, goals]);

  // CRUD: Add Goal
  const handleAddGoal = async (e) => {
    e.preventDefault();
    if (!title || !targetAmount || !deadline) {
      showToast('Please specify all required fields.', 'warning');
      return;
    }

    try {
      const res = await API.post('/savings', {
        title,
        targetAmount: parseFloat(targetAmount),
        currentAmount: initialAmount ? parseFloat(initialAmount) : 0,
        deadline,
      });

      if (res.data.success) {
        showToast('Savings target added!', 'success');
        setShowAddGoalModal(false);
        setTitle('');
        setTargetAmount('');
        setDeadline('');
        setInitialAmount('');
        fetchGoals();
      }
    } catch (err) {
      showToast('Failed to add savings target.', 'danger');
    }
  };

  // CRUD: Deposit to Goal
  const handleDepositSubmit = async (e) => {
    e.preventDefault();
    if (!depositAmount || isNaN(depositAmount) || parseFloat(depositAmount) <= 0) {
      showToast('Please specify valid deposit amount.', 'warning');
      return;
    }

    try {
      const res = await API.put(`/savings/${selectedGoal._id}`, {
        depositAmount: parseFloat(depositAmount),
      });

      if (res.data.success) {
        showToast(res.data.message, 'success');
        setShowDepositModal(false);
        setDepositAmount('');
        fetchGoals();
      }
    } catch (err) {
      showToast('Deposit action failed.', 'danger');
    }
  };

  // Delete Goal target
  const handleDeleteGoal = async (id, goalName) => {
    if (!window.confirm(`Delete savings target: ${goalName}?`)) return;

    try {
      const res = await API.delete(`/savings/${id}`);
      if (res.data.success) {
        showToast(`Goal targets cleared for ${goalName}!`, 'success');
        if (activeSimGoal?._id === id) setActiveSimGoal(null);
        fetchGoals();
      }
    } catch (err) {
      showToast('Failed to delete target.', 'danger');
    }
  };

  // Helpers
  const getPercent = (current, target) => {
    if (!target || target === 0) return 0;
    return Math.min(100, Math.round((current / target) * 100));
  };

  return (
    <div className={`min-h-screen flex flex-col font-sans transition-colors duration-300 ${
      darkMode ? 'bg-brand-darkBg text-slate-100' : 'bg-slate-50 text-slate-800'
    }`}>
      <Navbar onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} showMobileMenu={sidebarOpen} />

      <div className="flex flex-1">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        <main className="flex-1 p-4 sm:p-6 overflow-y-auto max-w-7xl mx-auto w-full flex flex-col gap-6">
          
          {/* Page Title */}
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">Savings Goals & Simulator</h2>
              <p className={`text-[10px] sm:text-xs mt-1 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                Set long-term savings targets, deposit surpluses, and forecast projections with dynamic multipliers
              </p>
            </div>
            <button
              onClick={() => setShowAddGoalModal(true)}
              className="btn-primary-glow flex items-center gap-1.5 text-[10px] font-bold py-2.5"
            >
              <Plus size={14} />
              <span>Define Target</span>
            </button>
          </div>

          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center gap-2">
              <div className="w-8 h-8 rounded-full border-4 border-indigo-500/20 border-t-indigo-500 animate-spin"></div>
              <p className="text-[10px] text-slate-400 font-bold tracking-wide">Syncing vaults...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Left Column: Savings Targets Lists (Span 1) */}
              <div className="flex flex-col gap-4">
                <div className={`p-5 rounded-3xl border text-left flex flex-col gap-4 ${
                  darkMode ? 'bg-brand-cardDark/40 border-slate-800/80' : 'bg-white border-slate-200 shadow-sm'
                }`}>
                  <h3 className="font-extrabold text-sm border-b border-slate-500/10 pb-3">
                    Active Wealth Targets
                  </h3>

                  <div className="flex flex-col gap-4 max-h-[500px] overflow-y-auto pr-1">
                    {goals.length > 0 ? (
                      goals.map((g) => {
                        const pct = getPercent(g.currentAmount, g.targetAmount);
                        const isAchieved = g.status === 'achieved';

                        return (
                          <div 
                            key={g._id}
                            className={`p-4 rounded-2xl border text-xs relative flex flex-col gap-1.5 transition-all select-none cursor-pointer ${
                              activeSimGoal?._id === g._id
                                ? 'bg-indigo-950/20 border-indigo-500/40 shadow-glow-primary'
                                : 'bg-[#0a0e1a]/60 border-slate-800 hover:border-slate-700'
                            }`}
                            onClick={() => setActiveSimGoal(g)}
                          >
                            {/* Achieved stamp watermark */}
                            {isAchieved && (
                              <div className="absolute right-3 top-3 text-emerald-400 text-xs flex items-center gap-1 font-bold animate-bounce bg-emerald-950/40 border border-emerald-500/20 px-2 py-0.5 rounded-lg">
                                <CheckCircle size={12} />
                                <span>100%</span>
                              </div>
                            )}

                            <div className="font-extrabold text-sm pr-12 truncate">{g.title}</div>
                            
                            <div className="flex justify-between font-bold text-[10px] mt-1 text-slate-400">
                              <span>Saved: Rs. {g.currentAmount.toLocaleString()}</span>
                              <span>Target: Rs. {g.targetAmount.toLocaleString()}</span>
                            </div>

                            {/* Goal bar progress indicator */}
                            <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                              <div 
                                className={`h-full rounded-full bg-gradient-to-r ${
                                  isAchieved ? 'from-emerald-500 to-cyan-400' : 'from-indigo-500 to-cyan-400'
                                }`}
                                style={{ width: `${pct}%` }}
                              ></div>
                            </div>

                            <div className="flex justify-between items-center text-[9px] text-slate-500 font-bold mt-1">
                              <span className="flex items-center gap-1">
                                <Calendar size={10} />
                                <span>Due: {new Date(g.deadline).toLocaleDateString()}</span>
                              </span>
                              
                              <div className="flex gap-2">
                                {!isAchieved && (
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setSelectedGoal(g);
                                      setShowDepositModal(true);
                                    }}
                                    className="text-indigo-400 hover:text-white px-2 py-0.5 rounded bg-indigo-500/10 hover:bg-indigo-600 transition-all font-bold"
                                  >
                                    + Deposit
                                  </button>
                                )}
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDeleteGoal(g._id, g.title);
                                  }}
                                  className="text-rose-500 hover:bg-rose-500/10 p-0.5 rounded transition-all"
                                >
                                  Clear
                                </button>
                              </div>
                            </div>

                          </div>
                        );
                      })
                    ) : (
                      <div className="py-12 text-center text-slate-500 text-xs">
                        No wealth goals configured. Define targets now!
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Right Column: AI what-if Strategy & Projection Curve (Span 2) */}
              <div className="lg:col-span-2 flex flex-col gap-6 text-left">
                
                {activeSimGoal ? (
                  <div className={`p-5 rounded-3xl border flex flex-col gap-5 ${
                    darkMode ? 'bg-brand-cardDark/40 border-slate-800/80 text-white backdrop-blur-md' : 'bg-white border-slate-200 shadow-sm'
                  }`}>
                    
                    {/* Header info */}
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-500/10 pb-3 gap-2">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-cyan-500/10 flex items-center justify-center text-cyan-400">
                          <TrendingUp size={16} />
                        </div>
                        <div>
                          <h4 className="font-extrabold text-sm">Wealth projection simulator</h4>
                          <p className="text-[10px] text-slate-400">Simulating: <strong>{activeSimGoal.title}</strong></p>
                        </div>
                      </div>

                      <div className={`flex items-center gap-1 p-0.5 rounded-xl border text-[10px] font-bold ${
                        darkMode ? 'bg-slate-900/50 border-slate-800' : 'bg-slate-100 border-slate-200'
                      }`}>
                        <button 
                          onClick={() => setSimMode('daily')}
                          className={`px-3 py-1 rounded-lg transition-all ${simMode === 'daily' ? 'bg-indigo-600 text-white' : 'text-slate-400'}`}
                        >
                          Daily Rate
                        </button>
                        <button 
                          onClick={() => setSimMode('monthly')}
                          className={`px-3 py-1 rounded-lg transition-all ${simMode === 'monthly' ? 'bg-indigo-600 text-white' : 'text-slate-400'}`}
                        >
                          Monthly Rate
                        </button>
                        <button 
                          onClick={() => setSimMode('trim')}
                          className={`px-3 py-1 rounded-lg transition-all ${simMode === 'trim' ? 'bg-indigo-600 text-white' : 'text-slate-400'}`}
                        >
                          Cut Spends
                        </button>
                      </div>
                    </div>

                    {/* Simulation Parameters controls */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                      
                      {/* Left: Slider Controller */}
                      <div className={`p-4 rounded-2xl border ${
                        darkMode ? 'bg-slate-950/40 border-slate-800' : 'bg-slate-50 border-slate-100'
                      }`}>
                        {simMode === 'daily' && (
                          <div className="flex flex-col gap-3">
                            <div className="flex justify-between font-bold text-xs">
                              <span>Daily Contribution Cap</span>
                              <span className="text-cyan-400">Rs. {dailySavings} / day</span>
                            </div>
                            <input
                              type="range"
                              min="50"
                              max="2000"
                              step="50"
                              value={dailySavings}
                              onChange={(e) => setDailySavings(parseInt(e.target.value))}
                              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                            />
                            <span className="text-[9px] text-slate-500 italic">Equivalent to Rs. {Math.round(dailySavings * 30.4).toLocaleString()}/month</span>
                          </div>
                        )}

                        {simMode === 'monthly' && (
                          <div className="flex flex-col gap-3">
                            <div className="flex justify-between font-bold text-xs">
                              <span>Monthly Contribution</span>
                              <span className="text-cyan-400">Rs. {monthlySavings} / month</span>
                            </div>
                            <input
                              type="range"
                              min="500"
                              max="30000"
                              step="500"
                              value={monthlySavings}
                              onChange={(e) => setMonthlySavings(parseInt(e.target.value))}
                              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                            />
                            <span className="text-[9px] text-slate-500 italic">Direct automated sweat transfer on payday</span>
                          </div>
                        )}

                        {simMode === 'trim' && (
                          <div className="flex flex-col gap-3">
                            <div className="flex flex-col gap-2 text-xs">
                              <label className="font-bold">Cut Spending Category</label>
                              <select
                                value={trimCategory}
                                onChange={(e) => setTrimCategory(e.target.value)}
                                className={`px-2.5 py-1.5 rounded-xl border text-xs ${
                                  darkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-slate-100 border-slate-200'
                                }`}
                              >
                                {categoriesList.map(cat => (
                                  <option key={cat} value={cat}>{cat}</option>
                                ))}
                              </select>
                            </div>
                            <div className="flex justify-between font-bold text-xs mt-2">
                              <span>Trim Percent</span>
                              <span className="text-rose-400">{trimPercent}% Less</span>
                            </div>
                            <input
                              type="range"
                              min="10"
                              max="100"
                              step="5"
                              value={trimPercent}
                              onChange={(e) => setTrimPercent(parseInt(e.target.value))}
                              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                            />
                          </div>
                        )}
                      </div>

                      {/* Right: Estimated calculations feedback */}
                      <div className="flex flex-col gap-3">
                        
                        {/* Dynamic Feasibility Pill Badge */}
                        <div className={`p-3 rounded-2xl border flex items-center gap-3 ${
                          simulationResults.isFeasible
                            ? 'bg-emerald-950/20 border-emerald-500/20 text-emerald-300'
                            : 'bg-rose-950/20 border-rose-500/20 text-rose-300'
                        }`}>
                          <span className="text-xl">
                            {simulationResults.isFeasible ? '🟢' : '🔴'}
                          </span>
                          <div className="text-left text-[11px]">
                            <span className="font-bold block uppercase text-[8px] tracking-wide">Target Deadline Feasibility</span>
                            <p className="opacity-90 mt-0.5 leading-relaxed">
                              {simulationResults.isFeasible 
                                ? 'Highly feasible! On this rate you reach the target on schedule!'
                                : 'Caution: Current contribution is too slow to hit the deadline.'}
                            </p>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div className="p-2.5 rounded-xl bg-slate-900/50 border border-slate-800 text-left">
                            <span className="text-slate-500 text-[9px] block">Timeframe to target</span>
                            <span className="font-extrabold text-sm text-cyan-400">{simulationResults.estimatedMonths} months</span>
                          </div>
                          <div className="p-2.5 rounded-xl bg-slate-900/50 border border-slate-800 text-left">
                            <span className="text-slate-500 text-[9px] block">Recommended Rate</span>
                            <span className="font-extrabold text-sm text-indigo-400">Rs. {simulationResults.recommendedMonthlyContribution}/Mo</span>
                          </div>
                        </div>

                      </div>

                    </div>

                    {/* Live Line Graph Projection Chart using Recharts */}
                    <div className="w-full h-56 mt-4">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={simulationResults.projection} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? '#1e293b' : '#f1f5f9'} vertical={false} />
                          <XAxis dataKey="monthLabel" tick={{ fill: '#94a3b8', fontSize: 10 }} axisLine={false} tickLine={false} />
                          <YAxis tick={{ fill: '#94a3b8', fontSize: 10 }} axisLine={false} tickLine={false} />
                          <Tooltip
                            formatter={(v) => `Rs. ${v}`}
                            contentStyle={{
                              backgroundColor: darkMode ? '#121a2e' : '#ffffff',
                              border: darkMode ? '1px solid #1e293b' : '1px solid #e2e8f0',
                              borderRadius: '12px',
                              fontSize: '11px',
                            }}
                          />
                          <Line type="monotone" dataKey="savedAmount" name="Savings Projection" stroke="#06b6d4" strokeWidth={3} dot={{ fill: '#06b6d4', r: 4 }} activeDot={{ r: 6 }} />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>

                    {/* Detailed AI feedback summary */}
                    <div className={`p-4 rounded-2xl border text-xs flex gap-2.5 items-start bg-indigo-950/15 border-indigo-500/20 text-indigo-200`}>
                      <Sparkles size={16} className="text-cyan-400 animate-pulse shrink-0 mt-0.5" />
                      <p className="leading-relaxed leading-normal">{simulationResults.insight}</p>
                    </div>

                  </div>
                ) : (
                  <div className="py-20 text-center flex flex-col items-center justify-center gap-2 border border-slate-800 rounded-3xl">
                    <HelpCircle size={32} className="text-slate-600" />
                    <p className="text-slate-400 text-xs font-bold">Please select or configure a wealth target goal on the left to begin what-if simulations!</p>
                  </div>
                )}

              </div>

            </div>
          )}

        </main>
      </div>

      {/* --- ADD SAVINGS GOAL TARGET MODAL DIALOG --- */}
      {showAddGoalModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className={`w-full max-w-md p-6 rounded-3xl border shadow-2xl transition-all text-left ${
            darkMode ? 'bg-brand-cardDark text-white border-slate-800' : 'bg-white text-slate-800 border-slate-200'
          }`}>
            <div className="flex items-center justify-between border-b border-slate-500/10 pb-3 mb-4">
              <h3 className="font-extrabold text-sm flex items-center gap-1.5">
                <Target size={16} className="text-indigo-400" />
                <span>Define Savings Goal</span>
              </h3>
              <button onClick={() => setShowAddGoalModal(false)} className="p-1.5 rounded-lg hover:bg-slate-500/10 text-slate-400">
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleAddGoal} className="flex flex-col gap-4 text-xs">
              
              <div className="flex flex-col gap-1.5">
                <label className="text-[9px] font-bold uppercase tracking-widest text-slate-400">Goal Title</label>
                <input
                  type="text"
                  placeholder="e.g. MacBook Pro M4 Fund"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className={`px-3 py-2 rounded-xl border focus:outline-none ${
                    darkMode ? 'bg-slate-950/60 border-slate-800 text-white' : 'bg-slate-100 border-slate-200'
                  }`}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[9px] font-bold uppercase tracking-widest text-slate-400">Target sum (Rs.)</label>
                  <input
                    type="number"
                    placeholder="0.00"
                    value={targetAmount}
                    onChange={(e) => setTargetAmount(e.target.value)}
                    className={`px-3 py-2 rounded-xl border focus:outline-none ${
                      darkMode ? 'bg-slate-950/60 border-slate-800 text-white' : 'bg-slate-100 border-slate-200'
                    }`}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[9px] font-bold uppercase tracking-widest text-slate-400">Initial Deposit (Rs.)</label>
                  <input
                    type="number"
                    placeholder="Optional"
                    value={initialAmount}
                    onChange={(e) => setInitialAmount(e.target.value)}
                    className={`px-3 py-2 rounded-xl border focus:outline-none ${
                      darkMode ? 'bg-slate-950/60 border-slate-800 text-white' : 'bg-slate-100 border-slate-200'
                    }`}
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[9px] font-bold uppercase tracking-widest text-slate-400">Deadline Date</label>
                <input
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className={`px-3 py-2 rounded-xl border focus:outline-none ${
                    darkMode ? 'bg-slate-950/60 border-slate-800 text-white' : 'bg-slate-100 border-slate-200'
                  }`}
                />
              </div>

              <button type="submit" className="btn-primary-glow text-xs py-2.5 mt-2 flex items-center justify-center gap-1.5">
                <span>Define target</span>
              </button>

            </form>
          </div>
        </div>
      )}

      {/* --- DEPOSIT MONEY MODAL DIALOG --- */}
      {showDepositModal && selectedGoal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className={`w-full max-w-md p-6 rounded-3xl border shadow-2xl transition-all text-left ${
            darkMode ? 'bg-brand-cardDark text-white border-slate-800' : 'bg-white text-slate-800 border-slate-200'
          }`}>
            <div className="flex items-center justify-between border-b border-slate-500/10 pb-3 mb-4">
              <h3 className="font-extrabold text-sm flex items-center gap-1.5">
                <Coins size={16} className="text-cyan-400 animate-bounce" />
                <span>Deposit to Savings Goal</span>
              </h3>
              <button onClick={() => setShowDepositModal(false)} className="p-1.5 rounded-lg hover:bg-slate-500/10 text-slate-400">
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleDepositSubmit} className="flex flex-col gap-4 text-xs">
              <p className="text-[10px] text-slate-500 leading-relaxed">
                Add savings towards goal: <strong>{selectedGoal.title}</strong>. This registers a mock investment/saving transfer in your ledger.
              </p>

              <div className="flex flex-col gap-1.5">
                <label className="text-[9px] font-bold uppercase tracking-widest text-slate-400">Deposit Amount (Rs.)</label>
                <input
                  type="number"
                  placeholder="0.00"
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(e.target.value)}
                  className={`px-3 py-2 rounded-xl border focus:outline-none ${
                    darkMode ? 'bg-slate-950/60 border-slate-800 text-white' : 'bg-slate-100 border-slate-200'
                  }`}
                />
              </div>

              <button type="submit" className="btn-accent-glow text-xs py-2.5 mt-2 flex items-center justify-center">
                <span>Post Deposit Transfer</span>
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default SavingsRecommendation;
