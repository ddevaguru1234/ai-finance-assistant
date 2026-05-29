import React from 'react';
import { NavLink } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { 
  LayoutDashboard, 
  ArrowLeftRight, 
  Sliders, 
  Target, 
  MessageSquare, 
  FilePieChart, 
  Landmark, 
  Settings, 
  X,
  Sparkles
} from 'lucide-react';

const Sidebar = ({ isOpen, onClose }) => {
  const { darkMode } = useTheme();

  // Navigation Links
  const menuItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Transactions', path: '/transactions', icon: ArrowLeftRight },
    { name: 'AI Budget Planner', path: '/budgets', icon: Sliders },
    { name: 'Savings & What-If', path: '/savings', icon: Target },
    { name: 'AI Chatbot', path: '/chatbot', icon: MessageSquare, hasAIBadge: true },
    { name: 'Reports & Export', path: '/reports', icon: FilePieChart },
    { name: 'Bank Integrator', path: '/bank-sync', icon: Landmark },
    { name: 'Profile Settings', path: '/settings', icon: Settings },
  ];

  return (
    <>
      {/* Mobile Drawer Overlay Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/60 lg:hidden backdrop-blur-sm transition-opacity"
        />
      )}

      {/* Main Sidebar Shell */}
      <aside className={`fixed top-0 bottom-0 left-0 z-50 w-64 border-r transition-all duration-300 lg:sticky lg:top-16 lg:h-[calc(100vh-64px)] ${
        isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      } ${
        darkMode 
          ? 'bg-[#0c1221] border-slate-800/80 text-slate-300' 
          : 'bg-slate-50 border-slate-200 text-slate-600'
      }`}>
        
        {/* Mobile Header Toggle inside Drawer */}
        <div className="h-16 flex items-center justify-between px-4 lg:hidden border-b border-slate-500/10">
          <span className="font-extrabold text-sm tracking-wide bg-gradient-to-r from-indigo-500 to-cyan-400 bg-clip-text text-transparent">
            FINANCIAL PORTAL
          </span>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-500/10 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation list */}
        <nav className="p-4 flex flex-col gap-1.5 h-full overflow-y-auto">
          
          <div className="px-3 mb-2 hidden lg:block">
            <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400 opacity-60">
              Personal Core
            </span>
          </div>

          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={({ isActive }) => `flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all group duration-200 hover:scale-[1.01] ${
                  isActive
                    ? darkMode
                      ? 'bg-gradient-to-r from-indigo-600/35 to-violet-600/10 text-white border border-indigo-500/30 shadow-[0_0_10px_rgba(99,102,241,0.1)]'
                      : 'bg-indigo-600 text-white shadow-md'
                    : darkMode
                    ? 'hover:bg-slate-800/50 hover:text-white border border-transparent'
                    : 'hover:bg-slate-200 hover:text-slate-900 border border-transparent'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon size={16} className={`transition-transform duration-300 group-hover:scale-110 ${
                    darkMode ? 'text-indigo-400 group-hover:text-cyan-400' : 'text-slate-400 group-hover:text-indigo-600'
                  }`} />
                  <span>{item.name}</span>
                </div>

                {item.hasAIBadge && (
                  <span className="text-[8px] font-extrabold bg-gradient-to-tr from-cyan-400 to-indigo-500 text-white px-2 py-0.5 rounded-full flex items-center gap-0.5 animate-pulse shadow-sm">
                    <Sparkles size={6} />
                    <span>AI</span>
                  </span>
                )}
              </NavLink>
            );
          })}

          {/* Quick Stats overview panel */}
          <div className={`mt-auto p-4 rounded-2xl border flex flex-col gap-2 relative overflow-hidden text-left ${
            darkMode
              ? 'bg-brand-cardDark/40 border-slate-800'
              : 'bg-white border-slate-200 shadow-sm'
          }`}>
            <div className="absolute -right-6 -bottom-6 w-16 h-16 bg-indigo-500/10 rounded-full blur-xl pointer-events-none"></div>
            <span className="font-bold text-[10px] text-indigo-400 flex items-center gap-1 select-none">
              🚀 Premium Active
            </span>
            <p className="text-[10px] opacity-75 leading-normal">
              Empowered with dual-cognitive AI analysis. Let's grow your wealth!
            </p>
          </div>

        </nav>
      </aside>
    </>
  );
};

export default Sidebar;
