import React from 'react';
import { useTheme } from '../../context/ThemeContext';
import { AlertTriangle, AlertCircle, CheckCircle2 } from 'lucide-react';

const BudgetProgress = ({ budgets = [] }) => {
  const { darkMode } = useTheme();

  // Helper to calculate percentage
  const getPercent = (spent, limit) => {
    if (!limit || limit === 0) return 0;
    return Math.min(100, Math.round((spent / limit) * 100));
  };

  const getMeterColor = (pct) => {
    if (pct >= 100) return 'bg-gradient-to-r from-rose-600 to-red-500 shadow-[0_0_10px_rgba(239,68,68,0.4)] animate-pulse';
    if (pct >= 80) return 'bg-gradient-to-r from-amber-500 to-orange-400 shadow-[0_0_8px_rgba(245,158,11,0.3)]';
    return 'bg-gradient-to-r from-emerald-500 to-cyan-400';
  };

  const getStatusText = (pct) => {
    if (pct >= 100) return { icon: AlertTriangle, style: 'text-rose-400', label: 'Overlimit' };
    if (pct >= 80) return { icon: AlertCircle, style: 'text-amber-400', label: 'Warning' };
    return { icon: CheckCircle2, style: 'text-emerald-400', label: 'On Track' };
  };

  // Filter out categories that have a 0 budget to focus on configured limits
  const activeBudgets = budgets.filter(b => b.limit > 0);

  return (
    <div className={`p-5 rounded-3xl border transition-all duration-300 h-full ${
      darkMode
        ? 'bg-brand-cardDark/40 border-slate-800/80 text-white backdrop-blur-md'
        : 'bg-white border-slate-200 text-slate-800 shadow-[0_4px_20px_rgba(0,0,0,0.02)]'
    }`}>
      
      <div className="border-b border-slate-500/10 pb-4 mb-4">
        <h4 className="font-extrabold text-sm tracking-tight">Active Budget Allocation</h4>
        <p className={`text-[10px] ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
          Month-to-date category limit allocations
        </p>
      </div>

      <div className="flex flex-col gap-4 max-h-[300px] overflow-y-auto pr-1">
        {activeBudgets.length > 0 ? (
          activeBudgets.map((b, idx) => {
            const pct = getPercent(b.spent, b.limit);
            const status = getStatusText(pct);
            const StatusIcon = status.icon;

            return (
              <div key={b._id || idx} className="flex flex-col gap-1 text-xs">
                
                {/* Metrics header label */}
                <div className="flex items-center justify-between font-bold">
                  <span className="opacity-95">{b.category}</span>
                  <div className="flex items-center gap-1.5 text-[10px]">
                    <StatusIcon size={12} className={status.style} />
                    <span className={status.style}>{status.label} ({pct}%)</span>
                  </div>
                </div>

                {/* dynamic layout bar slider */}
                <div className={`w-full h-2.5 rounded-full overflow-hidden ${
                  darkMode ? 'bg-slate-800' : 'bg-slate-100'
                }`}>
                  <div 
                    className={`h-full rounded-full transition-all duration-500 ${getMeterColor(pct)}`}
                    style={{ width: `${pct}%` }}
                  ></div>
                </div>

                {/* Subtext info */}
                <div className={`flex justify-between text-[9px] ${
                  darkMode ? 'text-slate-500' : 'text-slate-400'
                }`}>
                  <span>Spent: Rs. {b.spent.toLocaleString()}</span>
                  <span>Limit: Rs. {b.limit.toLocaleString()}</span>
                </div>

              </div>
            );
          })
        ) : (
          <div className="py-10 text-center flex flex-col items-center gap-2">
            <span className="text-xl">⚙️</span>
            <p className={`text-[10px] ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              No budgets allocated yet. Setup limits inside the budget manager.
            </p>
          </div>
        )}
      </div>

    </div>
  );
};

export default BudgetProgress;
