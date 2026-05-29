import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { useTheme } from '../context/ThemeContext';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import { 
  User, 
  Lock, 
  Sun, 
  Moon, 
  BellRing,
  Sparkles,
  ShieldCheck
} from 'lucide-react';

const ProfileSettings = () => {
  const { user, updateUserSettings } = useAuth();
  const { darkMode, toggleTheme } = useTheme();
  const { showToast } = useNotifications();

  // Sidebar Layout States
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  // Form Fields
  const [name, setName] = useState(user?.name || '');
  const [password, setPassword] = useState('');
  const [currency, setCurrency] = useState(user?.currency || 'INR');

  // Notifications Checks
  const [notifOverspending, setNotifOverspending] = useState(user?.notificationPreferences?.overspendingAlerts ?? true);
  const [notifBudget, setNotifBudget] = useState(user?.notificationPreferences?.budgetWarnings ?? true);
  const [notifSavings, setNotifSavings] = useState(user?.notificationPreferences?.savingsReminders ?? true);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const payload = {
      name,
      currency,
      notificationPreferences: {
        overspendingAlerts: notifOverspending,
        budgetWarnings: notifBudget,
        savingsReminders: notifSavings,
      }
    };

    if (password) {
      if (password.length < 6) {
        showToast('Password must be at least 6 characters.', 'warning');
        setLoading(false);
        return;
      }
      payload.password = password;
    }

    const res = await updateUserSettings(payload);
    if (res.success) {
      showToast('Preferences updated successfully!', 'success');
      setPassword('');
    } else {
      showToast(res.message, 'danger');
    }
    setLoading(false);
  };

  return (
    <div className={`min-h-screen flex flex-col font-sans transition-colors duration-300 ${
      darkMode ? 'bg-brand-darkBg text-slate-100' : 'bg-slate-50 text-slate-800'
    }`}>
      <Navbar onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} showMobileMenu={sidebarOpen} />

      <div className="flex flex-1">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        <main className="flex-1 p-4 sm:p-6 overflow-y-auto max-w-4xl mx-auto w-full flex flex-col gap-6 text-left">
          
          {/* Header section */}
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">Console & Profile Settings</h2>
            <p className={`text-[10px] sm:text-xs mt-1 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              Customize display layouts, modify password terms, and manage notification targets
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Left Column: Toggles (Theme, Currency, Notif Preferences) */}
            <div className="md:col-span-1 flex flex-col gap-5">
              
              {/* Theme Selector Box */}
              <div className={`p-5 rounded-3xl border flex flex-col gap-4 text-xs ${
                darkMode ? 'bg-brand-cardDark/40 border-slate-800/80' : 'bg-white border-slate-200'
              }`}>
                <span className="font-bold text-[10px] uppercase tracking-widest text-slate-400">Display Theme</span>
                
                <div className="flex items-center justify-between">
                  <span className="opacity-80">Interface Mode</span>
                  <button
                    onClick={toggleTheme}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-[10px] font-bold transition-all ${
                      darkMode
                        ? 'bg-slate-900 border-slate-800 text-yellow-400'
                        : 'bg-slate-100 border-slate-200 text-indigo-600'
                    }`}
                  >
                    {darkMode ? <Sun size={12} /> : <Moon size={12} />}
                    <span>{darkMode ? 'Light Theme' : 'Dark Theme'}</span>
                  </button>
                </div>
              </div>

              {/* Notification Toggles Box */}
              <div className={`p-5 rounded-3xl border flex flex-col gap-4 text-xs ${
                darkMode ? 'bg-brand-cardDark/40 border-slate-800/80' : 'bg-white border-slate-200'
              }`}>
                <span className="font-bold text-[10px] uppercase tracking-widest text-slate-400 flex items-center gap-1">
                  <BellRing size={12} className="text-indigo-400" />
                  <span>Alert Subscriptions</span>
                </span>

                <div className="flex flex-col gap-3 font-medium">
                  
                  <label className="flex items-center justify-between cursor-pointer select-none">
                    <span className="opacity-85 text-[11px]">Overspending Warnings</span>
                    <input
                      type="checkbox"
                      checked={notifOverspending}
                      onChange={(e) => setNotifOverspending(e.target.checked)}
                      className="w-4 h-4 rounded border-slate-800 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                    />
                  </label>

                  <label className="flex items-center justify-between cursor-pointer select-none">
                    <span className="opacity-85 text-[11px]">Budget Progress Caps</span>
                    <input
                      type="checkbox"
                      checked={notifBudget}
                      onChange={(e) => setNotifBudget(e.target.checked)}
                      className="w-4 h-4 rounded border-slate-800 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                    />
                  </label>

                  <label className="flex items-center justify-between cursor-pointer select-none">
                    <span className="opacity-85 text-[11px]">Savings Milestones</span>
                    <input
                      type="checkbox"
                      checked={notifSavings}
                      onChange={(e) => setNotifSavings(e.target.checked)}
                      className="w-4 h-4 rounded border-slate-800 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                    />
                  </label>

                </div>
              </div>

            </div>

            {/* Right Column: Profile Edit & Password Reset Form (Span 2) */}
            <div className="md:col-span-2">
              <div className={`p-5 sm:p-6 rounded-3xl border ${
                darkMode ? 'bg-brand-cardDark/40 border-slate-800/80' : 'bg-white border-slate-200 shadow-sm'
              }`}>
                
                <h3 className="font-extrabold text-sm border-b border-slate-500/10 pb-3 mb-5 flex items-center gap-1.5">
                  <User size={16} className="text-indigo-400" />
                  <span>Update Profile Identity</span>
                </h3>

                <form onSubmit={handleSubmit} className="flex flex-col gap-4 text-xs font-medium">
                  
                  {/* Read-only email banner */}
                  <div className="flex flex-col gap-1.5 opacity-60">
                    <label className="text-[9px] font-bold uppercase tracking-widest text-slate-400">Registered Email</label>
                    <input
                      type="text"
                      value={user?.email}
                      disabled
                      className={`px-3 py-2.5 rounded-xl border cursor-not-allowed ${
                        darkMode ? 'bg-slate-900 border-slate-800 text-slate-400' : 'bg-slate-100 border-slate-200 text-slate-500'
                      }`}
                    />
                  </div>

                  {/* Name field */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[9px] font-bold uppercase tracking-widest text-slate-400">Display Name</label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className={`px-3 py-2.5 rounded-xl border focus:outline-none focus:border-indigo-500 transition-all ${
                        darkMode ? 'bg-[#0a0e1a]/60 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-800'
                      }`}
                    />
                  </div>

                  {/* Currency selector */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[9px] font-bold uppercase tracking-widest text-slate-400">Display Currency</label>
                    <select
                      value={currency}
                      onChange={(e) => setCurrency(e.target.value)}
                      className={`px-3 py-2.5 rounded-xl border focus:outline-none focus:border-indigo-500 transition-all ${
                        darkMode ? 'bg-[#0a0e1a]/60 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-800'
                      }`}
                    >
                      <option value="INR">Indian Rupee (INR - Rs.)</option>
                      <option value="USD">United States Dollar (USD - $)</option>
                      <option value="EUR">Euro (EUR - €)</option>
                    </select>
                  </div>

                  {/* Password modifier */}
                  <div className="flex flex-col gap-1.5 relative border-t border-slate-500/10 pt-4 mt-1">
                    <label className="text-[9px] font-bold uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
                      <Lock size={12} className="text-amber-500" />
                      <span>Modify Access Password</span>
                    </label>
                    <input
                      type="password"
                      placeholder="Leave blank to preserve current password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className={`px-3 py-2.5 rounded-xl border focus:outline-none focus:border-indigo-500 transition-all ${
                        darkMode ? 'bg-[#0a0e1a]/60 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-800'
                      }`}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-primary-glow text-xs py-2.5 mt-2 flex items-center justify-center gap-1.5"
                  >
                    {loading ? (
                      <span className="w-4 h-4 rounded-full border-2 border-white/20 border-t-white animate-spin"></span>
                    ) : (
                      <>
                        <ShieldCheck size={14} />
                        <span>Save Preferences</span>
                      </>
                    )}
                  </button>

                </form>

              </div>
            </div>

          </div>

        </main>
      </div>

    </div>
  );
};

export default ProfileSettings;
