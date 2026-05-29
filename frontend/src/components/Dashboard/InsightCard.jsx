import React from 'react';
import { useTheme } from '../../context/ThemeContext';
import { Sparkles, TrendingDown, ArrowUpRight, HelpCircle } from 'lucide-react';
import { motion } from 'framer-motion';

const InsightCard = ({ 
  healthScore = 50, 
  rating = 'Fair', 
  ratingColor = '#fbbf24', 
  ratingAdvice = '', 
  recommendations = [] 
}) => {
  const { darkMode } = useTheme();

  return (
    <div className={`p-5 rounded-3xl border transition-all duration-300 h-full ${
      darkMode
        ? 'bg-brand-cardDark/40 border-slate-800/80 text-white backdrop-blur-md'
        : 'bg-white border-slate-200 text-slate-800 shadow-[0_4px_20px_rgba(0,0,0,0.02)]'
    }`}>
      
      {/* Title */}
      <div className="flex items-center gap-2 border-b border-slate-500/10 pb-4 mb-4">
        <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
          <Sparkles size={16} />
        </div>
        <div>
          <h4 className="font-extrabold text-sm tracking-tight">AI Financial Health & Insights</h4>
          <p className={`text-[10px] ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
            Intelligent optimization recommendations based on habits
          </p>
        </div>
      </div>

      {/* Main Grid: Left Gauge, Right Recommendations */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Left Column: Premium Rating Score Gauge */}
        <div className={`p-4 rounded-2xl border flex flex-col items-center justify-center text-center relative overflow-hidden ${
          darkMode ? 'bg-slate-950/40 border-slate-800' : 'bg-slate-50 border-slate-100 shadow-inner'
        }`}>
          <span className={`text-[9px] font-bold uppercase tracking-widest ${
            darkMode ? 'text-slate-400' : 'text-slate-500'
          }`}>
            Financial Health Rating
          </span>
          
          {/* Animated Circle Score */}
          <div className="relative w-28 h-28 my-3 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="56"
                cy="56"
                r="46"
                className={`${darkMode ? 'stroke-slate-800' : 'stroke-slate-200'}`}
                strokeWidth="7"
                fill="transparent"
              />
              <motion.circle
                cx="56"
                cy="56"
                r="46"
                stroke={ratingColor}
                strokeWidth="8"
                fill="transparent"
                strokeDasharray={290}
                initial={{ strokeDashoffset: 290 }}
                animate={{ strokeDashoffset: 290 - (290 * healthScore) / 100 }}
                transition={{ duration: 1.2, ease: 'easeOut' }}
              />
            </svg>
            <div className="absolute flex flex-col items-center justify-center">
              <span className="text-2xl font-extrabold tracking-tight">{healthScore}</span>
              <span className="text-[8px] font-bold text-slate-500 uppercase">Points</span>
            </div>
          </div>

          <h3 className="font-bold text-xs uppercase tracking-wide" style={{ color: ratingColor }}>
            {rating}
          </h3>
          <p className={`text-[9px] mt-2 leading-relaxed opacity-85 ${
            darkMode ? 'text-slate-400' : 'text-slate-500'
          }`}>
            {ratingAdvice || 'Analyze expenditures to construct optimized targets.'}
          </p>
        </div>

        {/* Right Column: AI Recommendations List */}
        <div className="md:col-span-2 flex flex-col gap-2 max-h-[220px] overflow-y-auto pr-1 text-left">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">
            Recommended Actions
          </span>
          
          {recommendations.length > 0 ? (
            recommendations.map((rec, index) => (
              <div
                key={index}
                className={`p-3 rounded-xl border flex items-start gap-2.5 transition-all text-xs ${
                  rec.type === 'warning'
                    ? 'bg-rose-950/10 border-rose-500/10 text-rose-300'
                    : rec.type === 'success'
                    ? 'bg-emerald-950/10 border-emerald-500/10 text-emerald-300'
                    : 'bg-indigo-950/10 border-indigo-500/10 text-indigo-300'
                }`}
              >
                <div className="mt-0.5 shrink-0">
                  {rec.type === 'warning' && <TrendingDown size={14} className="text-rose-400" />}
                  {rec.type === 'success' && <ArrowUpRight size={14} className="text-emerald-400" />}
                  {rec.type === 'info' && <HelpCircle size={14} className="text-indigo-400" />}
                </div>

                <div className="flex flex-col gap-0.5">
                  <div className="flex items-center justify-between font-bold text-xs">
                    <span>{rec.title}</span>
                    {rec.savingPotential > 0 && (
                      <span className="text-[9px] bg-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded-full">
                        +Rs. {rec.savingPotential} potential
                      </span>
                    )}
                  </div>
                  <p className="text-[10px] leading-relaxed opacity-85 mt-1">{rec.message}</p>
                </div>
              </div>
            ))
          ) : (
            <div className="h-full flex items-center justify-center text-slate-500 text-xs py-8">
              No recommendations generated yet.
            </div>
          )}
        </div>

      </div>

    </div>
  );
};

export default InsightCard;
