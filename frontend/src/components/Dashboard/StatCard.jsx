import React from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '../../context/ThemeContext';

const StatCard = ({ title, value, change, icon: Icon, type = 'info', trend = null }) => {
  const { darkMode } = useTheme();

  // Color mappings
  const borderColors = {
    income: 'border-emerald-500/20 group-hover:border-emerald-500/50 shadow-[0_0_15px_rgba(16,185,129,0.02)] hover:shadow-[0_0_15px_rgba(16,185,129,0.06)]',
    expense: 'border-rose-500/20 group-hover:border-rose-500/50 shadow-[0_0_15px_rgba(239,68,68,0.02)] hover:shadow-[0_0_15px_rgba(239,68,68,0.06)]',
    savings: 'border-cyan-500/20 group-hover:border-cyan-500/50 shadow-[0_0_15px_rgba(6,182,212,0.02)] hover:shadow-[0_0_15px_rgba(6,182,212,0.06)]',
    info: 'border-indigo-500/20 group-hover:border-indigo-500/50 shadow-[0_0_15px_rgba(79,70,229,0.02)] hover:shadow-[0_0_15px_rgba(79,70,229,0.06)]',
  };

  const iconColors = {
    income: 'bg-emerald-500/10 text-emerald-400',
    expense: 'bg-rose-500/10 text-rose-400',
    savings: 'bg-cyan-500/10 text-cyan-400',
    info: 'bg-indigo-500/10 text-indigo-400',
  };

  return (
    <motion.div
      whileHover={{ y: -3, scale: 1.01 }}
      transition={{ type: 'spring', stiffness: 300, damping: 25 }}
      className={`group p-5 rounded-3xl border transition-all duration-300 ${borderColors[type]} ${
        darkMode
          ? 'bg-brand-cardDark/40 backdrop-blur-md text-white'
          : 'bg-white text-slate-800 shadow-[0_4px_20px_rgba(0,0,0,0.02)]'
      }`}
    >
      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <span className={`text-[10px] font-bold uppercase tracking-widest ${
            darkMode ? 'text-slate-400' : 'text-slate-500'
          }`}>
            {title}
          </span>
          <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight mt-1">
            {value}
          </h3>
        </div>

        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${iconColors[type]} shadow-inner shrink-0`}>
          <Icon size={20} />
        </div>
      </div>

      {trend && (
        <div className="flex items-center gap-1.5 mt-3 text-[10px]">
          <span className={`font-extrabold px-2 py-0.5 rounded-full ${
            trend === 'up'
              ? 'bg-emerald-500/10 text-emerald-400'
              : trend === 'down'
              ? 'bg-rose-500/10 text-rose-400'
              : 'bg-slate-500/10 text-slate-400'
          }`}>
            {trend === 'up' ? '+' : ''}{change}
          </span>
          <span className={darkMode ? 'text-slate-500' : 'text-slate-400'}>vs last month</span>
        </div>
      )}
    </motion.div>
  );
};

export default StatCard;
