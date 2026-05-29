import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Bell, Sun, Moon, LogOut, User, Menu, X, Landmark } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

const Navbar = ({ onToggleSidebar, showMobileMenu }) => {
  const { user, logout } = useAuth();
  const { darkMode, toggleTheme } = useTheme();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const navigate = useNavigate();

  // Simulated notifications list that updates based on transactions or static starters
  const [notifications] = useState([
    {
      id: 1,
      title: 'Budget Alert (Shopping)',
      text: 'You have utilized 85% of your shopping limit. Tap to audit.',
      type: 'warning',
      time: '1 hour ago',
    },
    {
      id: 2,
      title: 'Savings Goal Achieved! 🏆',
      text: 'Congratulations! You reached 100% of your Laptop Fund savings goal.',
      type: 'success',
      time: '2 hours ago',
    },
    {
      id: 3,
      title: 'Mock Bank Account Synced',
      text: 'SBI Checking transactions synchronized successfully.',
      type: 'info',
      time: '1 day ago',
    }
  ]);

  const handleLogoutClick = () => {
    logout();
    navigate('/');
  };

  return (
    <header className={`sticky top-0 z-40 w-full border-b transition-all duration-300 ${
      darkMode 
        ? 'bg-[#0b0f19]/80 border-slate-800 text-white backdrop-blur-md' 
        : 'bg-white/80 border-slate-200 text-slate-800 backdrop-blur-md'
    }`}>
      <div className="px-4 h-16 flex items-center justify-between">
        
        {/* Left Section: Branding & Mobile Menu Toggle */}
        <div className="flex items-center gap-3">
          <button
            onClick={onToggleSidebar}
            className="p-2 rounded-lg hover:bg-slate-500/10 lg:hidden transition-colors"
          >
            {showMobileMenu ? <X size={20} /> : <Menu size={20} />}
          </button>
          
          <Link to="/dashboard" className="flex items-center gap-2 select-none group">
            <span className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-cyan-400 flex items-center justify-center text-white font-extrabold text-lg shadow-[0_0_15px_rgba(99,102,241,0.5)] group-hover:scale-105 transition-transform duration-300">
              ⚡
            </span>
            <span className="font-extrabold text-lg bg-gradient-to-r from-indigo-500 to-cyan-400 bg-clip-text text-transparent group-hover:opacity-90 transition-opacity">
              GeoNixa <span className="font-light text-sm hidden sm:inline text-slate-400">AI</span>
            </span>
          </Link>
        </div>

        {/* Right Section: Core Utility Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          
          {/* Bank Sync Indicator Shortcut */}
          <Link
            to="/bank-sync"
            title="Manage linked bank accounts"
            className={`p-2 rounded-xl border flex items-center gap-1.5 transition-all text-xs font-semibold ${
              darkMode
                ? 'bg-slate-900/40 border-slate-800 text-slate-300 hover:border-slate-700 hover:text-white'
                : 'bg-slate-100 border-slate-200 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
            }`}
          >
            <Landmark size={14} className="text-cyan-400 animate-pulse-slow" />
            <span className="hidden md:inline">Bank Vault</span>
          </Link>

          {/* Theme Mode Toggle Button */}
          <button
            onClick={toggleTheme}
            className={`p-2 rounded-xl border transition-all ${
              darkMode
                ? 'bg-slate-900/40 border-slate-800 text-yellow-400 hover:bg-slate-800/40'
                : 'bg-slate-100 border-slate-200 text-indigo-600 hover:bg-slate-200'
            }`}
            title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {darkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {/* Alerts Bell Button & Drawer Dropdown */}
          <div className="relative">
            <button
              onClick={() => {
                setShowNotifications(!showNotifications);
                setShowUserMenu(false);
              }}
              className={`p-2 rounded-xl border relative transition-all ${
                darkMode
                  ? 'bg-slate-900/40 border-slate-800 text-slate-300 hover:bg-slate-800/40 hover:text-white'
                  : 'bg-slate-100 border-slate-200 text-slate-600 hover:bg-slate-200'
              }`}
            >
              <Bell size={18} />
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-brand-darkBg animate-ping"></span>
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-rose-500"></span>
            </button>

            {showNotifications && (
              <div className={`absolute right-0 mt-3 w-80 rounded-2xl border shadow-2xl p-4 transition-all duration-300 ${
                darkMode
                  ? 'bg-brand-cardDark/95 border-slate-800 text-white backdrop-blur-xl'
                  : 'bg-white border-slate-200 text-slate-800'
              }`}>
                <div className="flex items-center justify-between border-b pb-2 mb-2 border-slate-500/10">
                  <h4 className="font-bold text-sm">Notifications Center</h4>
                  <span className="text-[10px] bg-indigo-600/20 text-indigo-400 px-2 py-0.5 rounded-full font-bold">3 New</span>
                </div>
                <div className="flex flex-col gap-2 max-h-64 overflow-y-auto">
                  {notifications.map((notif) => (
                    <div
                      key={notif.id}
                      className={`p-2.5 rounded-xl border flex flex-col gap-0.5 cursor-pointer hover:opacity-95 transition-opacity ${
                        notif.type === 'success'
                          ? 'bg-emerald-950/20 border-emerald-500/20 text-emerald-300'
                          : notif.type === 'warning'
                          ? 'bg-rose-950/20 border-rose-500/20 text-rose-300'
                          : 'bg-blue-950/20 border-blue-500/20 text-blue-300'
                      }`}
                    >
                      <span className="font-bold text-xs">{notif.title}</span>
                      <p className="text-[11px] opacity-80 leading-normal">{notif.text}</p>
                      <span className="text-[9px] opacity-50 self-end mt-1">{notif.time}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* User Settings Dropdown Drawer */}
          <div className="relative">
            <button
              onClick={() => {
                setShowUserMenu(!showUserMenu);
                setShowNotifications(false);
              }}
              className="flex items-center gap-2 p-1.5 rounded-xl border border-transparent hover:border-slate-500/20 transition-all select-none active:scale-95"
            >
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-white font-extrabold text-xs shadow-md uppercase">
                {user?.name ? user.name[0] : 'U'}
              </div>
              <span className="hidden md:inline font-bold text-xs opacity-90 max-w-[80px] truncate">{user?.name}</span>
            </button>

            {showUserMenu && (
              <div className={`absolute right-0 mt-3 w-48 rounded-2xl border shadow-2xl p-2 transition-all duration-300 ${
                darkMode
                  ? 'bg-brand-cardDark/95 border-slate-800 text-white backdrop-blur-xl'
                  : 'bg-white border-slate-200 text-slate-800'
              }`}>
                <div className="px-3 py-2 border-b border-slate-500/10 mb-1">
                  <p className="font-bold text-xs truncate">{user?.name}</p>
                  <p className="text-[10px] opacity-55 truncate">{user?.email}</p>
                </div>
                
                <Link
                  to="/settings"
                  onClick={() => setShowUserMenu(false)}
                  className="flex items-center gap-2 p-2 rounded-xl text-xs font-semibold hover:bg-slate-500/10 transition-colors"
                >
                  <User size={14} />
                  <span>Profile Settings</span>
                </Link>
                
                <button
                  onClick={handleLogoutClick}
                  className="w-full flex items-center gap-2 p-2 rounded-xl text-xs font-bold text-rose-500 hover:bg-rose-500/10 transition-colors mt-1"
                >
                  <LogOut size={14} />
                  <span>Sign Out</span>
                </button>
              </div>
            )}
          </div>

        </div>

      </div>
    </header>
  );
};

export default Navbar;
