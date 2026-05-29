import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { useTheme } from '../context/ThemeContext';
import API from '../services/api';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import { 
  Landmark, 
  RefreshCw, 
  CheckCircle, 
  ShieldCheck, 
  ArrowRight,
  TrendingUp,
  X
} from 'lucide-react';

const BankIntegration = () => {
  const { darkMode } = useTheme();
  const { showToast } = useNotifications();

  // Layout states
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [showLinkModal, setShowLinkModal] = useState(false);

  // Bank Data States
  const [accounts, setAccounts] = useState([]);
  const [selectedBank, setSelectedBank] = useState('State Bank of India');
  const [accType, setAccType] = useState('Checking');

  const popularBanks = [
    { name: 'State Bank of India', code: 'SBI', logo: '🏛️' },
    { name: 'HDFC Bank', code: 'HDFC', logo: '🏦' },
    { name: 'ICICI Bank', code: 'ICICI', logo: '💎' },
    { name: 'Chase Bank', code: 'CHASE', logo: '✨' },
  ];

  const fetchBankAccounts = async () => {
    setLoading(true);
    try {
      const res = await API.get('/bank/accounts');
      if (res.data.success) {
        setAccounts(res.data.accounts);
      }
    } catch (err) {
      console.error(err);
      showToast('Failed to fetch linked accounts.', 'danger');
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchBankAccounts();
  }, []);

  // Sync Transactions
  const handleVaultSync = async () => {
    setSyncing(true);
    showToast('Connecting SBI & ICICI secure vaults...', 'info');

    try {
      const res = await API.post('/bank/sync');
      if (res.data.success) {
        if (res.data.syncedCount > 0) {
          showToast(`Synced ${res.data.syncedCount} new transactions successfully!`, 'success');
        } else {
          showToast('Transactions are already fully up to date!', 'success');
        }
      }
    } catch (err) {
      showToast('Vault synchronization failed.', 'danger');
    }
    setSyncing(false);
  };

  // Add dynamic account link
  const handleLinkSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await API.post('/bank/link', {
        institutionName: selectedBank,
        accountType: accType,
      });

      if (res.data.success) {
        showToast(res.data.message, 'success');
        setShowLinkModal(false);
        fetchBankAccounts();
      }
    } catch (err) {
      showToast('Linking failed.', 'danger');
    }
  };

  return (
    <div className={`min-h-screen flex flex-col font-sans transition-colors duration-300 ${
      darkMode ? 'bg-brand-darkBg text-slate-100' : 'bg-slate-50 text-slate-800'
    }`}>
      <Navbar onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} showMobileMenu={sidebarOpen} />

      <div className="flex flex-1">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        <main className="flex-1 p-4 sm:p-6 overflow-y-auto max-w-7xl mx-auto w-full flex flex-col gap-6 text-left">
          
          {/* Header section */}
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">Bank API Integration</h2>
              <p className={`text-[10px] sm:text-xs mt-1 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                Simulate Plaid financial vaults, link mock balances, and synchronize bank transaction streams
              </p>
            </div>
            
            <button
              onClick={handleVaultSync}
              disabled={syncing}
              className="btn-accent-glow flex items-center gap-1.5 text-[10px] font-bold py-2.5 disabled:opacity-60"
            >
              <RefreshCw size={14} className={syncing ? 'animate-spin' : ''} />
              <span>{syncing ? 'Syncing Vault...' : 'Synchronize Vault'}</span>
            </button>
          </div>

          {/* Plaid Banner Info */}
          <div className={`p-4 rounded-3xl border flex items-start gap-4 ${
            darkMode ? 'bg-cyan-950/20 border-cyan-500/20 text-cyan-300' : 'bg-cyan-50 border-cyan-100'
          }`}>
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center shrink-0">
              <ShieldCheck size={20} className="animate-pulse" />
            </div>
            <div className="text-xs">
              <span className="font-extrabold uppercase text-[9px] tracking-wider block">Isolated Developer Sandbox Connect</span>
              <p className="opacity-90 mt-1 leading-relaxed leading-normal">
                This area acts as a full-fledged isolated secure mock vault. Click **Synchronize Vault** above, and the assistant will bulk synchronize realistic checking logs (rent auto-debit, payroll payouts, streaming entertainment bills) directly into your dashboard to instantly experience a populated fintech platform!
              </p>
            </div>
          </div>

          {loading ? (
            <div className="py-16 flex flex-col items-center justify-center gap-2">
              <div className="w-8 h-8 rounded-full border-4 border-indigo-500/20 border-t-indigo-500 animate-spin"></div>
              <p className="text-[10px] text-slate-400 font-bold tracking-wide">Syncing vaults...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Left Side: Linked Bank Cards (Span 2) */}
              <div className="lg:col-span-2 flex flex-col gap-4">
                <div className={`p-5 rounded-3xl border ${
                  darkMode ? 'bg-brand-cardDark/40 border-slate-800/80' : 'bg-white border-slate-200 shadow-sm'
                }`}>
                  <div className="flex justify-between items-center border-b border-slate-500/10 pb-3 mb-4">
                    <h3 className="font-extrabold text-sm">Linked Card Accounts</h3>
                    <button
                      onClick={() => setShowLinkModal(true)}
                      className="text-[10px] font-bold text-indigo-400 hover:text-white px-2.5 py-1 rounded bg-indigo-500/10 hover:bg-indigo-600 transition-all"
                    >
                      + Connect Bank
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {accounts.map(acc => (
                      <div
                        key={acc.id}
                        className="p-5 rounded-2xl border border-slate-800 bg-[#0a0e1a]/60 flex flex-col gap-3 relative overflow-hidden"
                      >
                        <div className="absolute top-0 right-0 w-16 h-16 bg-cyan-500/5 rounded-full blur-xl"></div>
                        
                        <div className="flex justify-between items-start font-bold">
                          <div>
                            <span className="text-[10px] text-slate-400 block">{acc.institution}</span>
                            <span className="text-xs mt-1 block truncate max-w-[140px]">{acc.name}</span>
                          </div>
                          <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-cyan-400 font-extrabold uppercase">
                            {acc.type}
                          </span>
                        </div>

                        <div className="font-mono text-slate-500 text-[10px] mt-1">
                          •••• •••• •••• {acc.mask}
                        </div>

                        <div className="flex items-center justify-between mt-2 border-t border-slate-800 pt-2 font-bold">
                          <span className="text-[10px] text-slate-400">Available Balance</span>
                          <span className="text-sm text-emerald-400">Rs. {acc.balance.toLocaleString()}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                </div>
              </div>

              {/* Right Side: Popular Institutes Shortcuts */}
              <div>
                <div className={`p-5 rounded-3xl border flex flex-col gap-4 ${
                  darkMode ? 'bg-brand-cardDark/40 border-slate-800/80' : 'bg-white border-slate-200 shadow-sm'
                }`}>
                  <h3 className="font-extrabold text-sm border-b border-slate-500/10 pb-3">
                    Vault Institutions
                  </h3>

                  <div className="flex flex-col gap-2">
                    {popularBanks.map(pb => (
                      <div
                        key={pb.code}
                        onClick={() => {
                          setSelectedBank(pb.name);
                          setShowLinkModal(true);
                        }}
                        className="p-3 rounded-2xl border border-slate-800 bg-[#0a0e1a]/40 hover:border-indigo-500/40 cursor-pointer flex justify-between items-center text-xs transition-all select-none hover:scale-[1.01]"
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-lg">{pb.logo}</span>
                          <span className="font-bold">{pb.name}</span>
                        </div>
                        <ArrowRight size={12} className="text-slate-500" />
                      </div>
                    ))}
                  </div>

                </div>
              </div>

            </div>
          )}

        </main>
      </div>

      {/* --- CONNECT BANK MODAL DIALOG --- */}
      {showLinkModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className={`w-full max-w-md p-6 rounded-3xl border shadow-2xl transition-all text-left ${
            darkMode ? 'bg-brand-cardDark text-white border-slate-800' : 'bg-white text-slate-800 border-slate-200'
          }`}>
            <div className="flex items-center justify-between border-b border-slate-500/10 pb-3 mb-4">
              <h3 className="font-extrabold text-sm flex items-center gap-1.5">
                <Landmark size={16} className="text-indigo-400" />
                <span>Link Simulated Account</span>
              </h3>
              <button onClick={() => setShowLinkModal(false)} className="p-1.5 rounded-lg hover:bg-slate-500/10 text-slate-400">
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleLinkSubmit} className="flex flex-col gap-4 text-xs">
              
              <div className="flex flex-col gap-1.5">
                <label className="text-[9px] font-bold uppercase tracking-widest text-slate-400">Select Bank</label>
                <select
                  value={selectedBank}
                  onChange={(e) => setSelectedBank(e.target.value)}
                  className={`px-3 py-2 rounded-xl border focus:outline-none ${
                    darkMode ? 'bg-slate-950/60 border-slate-800 text-white' : 'bg-slate-100 border-slate-200'
                  }`}
                >
                  {popularBanks.map(pb => (
                    <option key={pb.name} value={pb.name}>{pb.name}</option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[9px] font-bold uppercase tracking-widest text-slate-400">Account Type</label>
                <select
                  value={accType}
                  onChange={(e) => setAccType(e.target.value)}
                  className={`px-3 py-2 rounded-xl border focus:outline-none ${
                    darkMode ? 'bg-slate-950/60 border-slate-800 text-white' : 'bg-slate-100 border-slate-200'
                  }`}
                >
                  <option value="Checking">Checking Account</option>
                  <option value="Savings">Savings Account</option>
                  <option value="Credit Card">Credit Card</option>
                </select>
              </div>

              <button type="submit" className="btn-primary-glow text-xs py-2.5 mt-2 flex items-center justify-center gap-1.5">
                <ShieldCheck size={14} />
                <span>Connect Vault Securely</span>
              </button>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default BankIntegration;
