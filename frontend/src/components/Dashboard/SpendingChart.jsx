import React, { useState } from 'react';
import { 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  Tooltip, 
  Legend, 
  AreaChart, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Area 
} from 'recharts';
import { useTheme } from '../../context/ThemeContext';
import { PieChart as PieIcon, AreaChart as AreaIcon } from 'lucide-react';

const SpendingChart = ({ categoryBreakdown = [], weeklyExpenses = [] }) => {
  const { darkMode } = useTheme();
  const [chartType, setChartType] = useState('category'); // 'category' or 'trend'

  // Curated premium color palette
  const COLORS = {
    Food: '#8b5cf6',        // Violet
    Shopping: '#ef4444',    // Red
    Transport: '#06b6d4',   // Cyan
    Bills: '#f59e0b',       // Amber
    Entertainment: '#ec4899',// Pink
    Healthcare: '#10b981',  // Emerald
    Investment: '#3b82f6',  // Blue
    Education: '#6366f1',   // Indigo
    Others: '#64748b',      // Slate
  };

  const DEFAULT_COLORS = ['#6366f1', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#8b5cf6', '#3b82f6', '#64748b'];

  // Formatter for Tooltip
  const formatCurrency = (val) => `Rs. ${Math.round(val)}`;

  const cleanCategoryData = categoryBreakdown.filter(item => item.value > 0);

  return (
    <div className={`p-5 rounded-3xl border transition-all duration-300 h-full ${
      darkMode
        ? 'bg-brand-cardDark/40 border-slate-800/80 text-white backdrop-blur-md'
        : 'bg-white border-slate-200 text-slate-800 shadow-[0_4px_20px_rgba(0,0,0,0.02)]'
    }`}>
      
      {/* Chart Headers and Toggles */}
      <div className="flex items-center justify-between border-b border-slate-500/10 pb-4 mb-5">
        <div>
          <h4 className="font-extrabold text-sm tracking-tight">Financial Visualizations</h4>
          <p className={`text-[10px] ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
            {chartType === 'category' ? 'Outlays by category sector' : 'Weekly spending timeline velocity'}
          </p>
        </div>

        <div className={`flex items-center gap-1 p-0.5 rounded-xl border ${
          darkMode ? 'bg-slate-900/50 border-slate-800' : 'bg-slate-100 border-slate-200'
        }`}>
          <button
            onClick={() => setChartType('category')}
            className={`p-1.5 rounded-lg transition-all ${
              chartType === 'category'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
            title="Category distribution"
          >
            <PieIcon size={14} />
          </button>
          <button
            onClick={() => setChartType('trend')}
            className={`p-1.5 rounded-lg transition-all ${
              chartType === 'trend'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
            title="Spending Velocity"
          >
            <AreaIcon size={14} />
          </button>
        </div>
      </div>

      {/* Chart Display Frame */}
      <div className="w-full h-64 sm:h-72">
        {chartType === 'category' ? (
          cleanCategoryData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={cleanCategoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {cleanCategoryData.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={COLORS[entry.name] || DEFAULT_COLORS[index % DEFAULT_COLORS.length]} 
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={formatCurrency}
                  contentStyle={{
                    backgroundColor: darkMode ? '#121a2e' : '#ffffff',
                    border: darkMode ? '1px solid #1e293b' : '1px solid #e2e8f0',
                    borderRadius: '12px',
                    fontSize: '11px',
                    color: darkMode ? '#ffffff' : '#000000',
                  }}
                />
                <Legend
                  verticalAlign="bottom"
                  height={36}
                  iconSize={8}
                  iconType="circle"
                  wrapperStyle={{ fontSize: '10px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center flex-col gap-2">
              <span className="text-xl">📊</span>
              <p className={`text-[10px] ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>No expense distribution records available for this range.</p>
            </div>
          )
        ) : (
          /* WEEKLY SPENDING CHART */
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={weeklyExpenses} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
              <defs>
                <linearGradient id="colorSpend" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid 
                strokeDasharray="3 3" 
                stroke={darkMode ? '#1e293b' : '#f1f5f9'} 
                vertical={false} 
              />
              <XAxis 
                dataKey="name" 
                tick={{ fill: darkMode ? '#94a3b8' : '#64748b', fontSize: 10 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis 
                tick={{ fill: darkMode ? '#94a3b8' : '#64748b', fontSize: 10 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                formatter={formatCurrency}
                contentStyle={{
                  backgroundColor: darkMode ? '#121a2e' : '#ffffff',
                  border: darkMode ? '1px solid #1e293b' : '1px solid #e2e8f0',
                  borderRadius: '12px',
                  fontSize: '11px',
                  color: darkMode ? '#ffffff' : '#000000',
                }}
              />
              <Area 
                type="monotone" 
                dataKey="amount" 
                stroke="#6366f1" 
                strokeWidth={2.5}
                fillOpacity={1} 
                fill="url(#colorSpend)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>

    </div>
  );
};

export default SpendingChart;
