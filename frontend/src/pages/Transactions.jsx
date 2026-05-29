import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { useTheme } from '../context/ThemeContext';
import API from '../services/api';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import { 
  Plus, 
  Search, 
  Trash2, 
  Edit3, 
  Filter, 
  Sparkles,
  ChevronLeft,
  ChevronRight,
  X,
  Landmark
} from 'lucide-react';

const Transactions = () => {
  const { darkMode } = useTheme();
  const { showToast } = useNotifications();

  // Core layout states
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  // Data states
  const [transactions, setTransactions] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);

  // Filters state
  const [search, setSearch] = useState('');
  const [type, setType] = useState('all');
  const [category, setCategory] = useState('all');
  const [pageLimit] = useState(8);

  // Form Modals state
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState(null);

  // Form values state
  const [amount, setAmount] = useState('');
  const [transType, setTransType] = useState('expense');
  const [transCategory, setTransCategory] = useState('Others');
  const [description, setDescription] = useState('');
  const [transDate, setTransDate] = useState(new Date().toISOString().split('T')[0]);

  // Categories list
  const categoriesList = ['Food', 'Shopping', 'Transport', 'Bills', 'Entertainment', 'Healthcare', 'Investment', 'Education', 'Others'];

  // AI Categorizer trigger helper for client-side live preview during typing!
  const getAiAutoCategorizePreview = (desc) => {
    if (!desc) return 'Others';
    const text = desc.toLowerCase();
    
    const mappings = {
      Food: ['mcdonald', 'burger', 'pizza', 'food', 'restaurant', 'starbucks', 'coffee', 'dinner', 'lunch', 'grocery', 'groceries', 'swiggy', 'zomato', 'eat', 'cafe', 'kfc'],
      Shopping: ['amazon', 'walmart', 'nike', 'shopping', 'clothes', 'mall', 'flipkart', 'myntra', 'zara', 'boots', 'shoes', 'fashion'],
      Transport: ['uber', 'ola', 'train', 'flight', 'taxi', 'metro', 'bus', 'petrol', 'gas', 'fuel', 'commute', 'cab'],
      Bills: ['electricity', 'water', 'rent', 'wifi', 'internet', 'broadband', 'mobile bill', 'recharge', 'utility', 'utilities', 'phone bill'],
      Entertainment: ['movie', 'cinema', 'club', 'bar', 'concert', 'game', 'steam', 'ps5', 'pub', 'beer', 'wine', 'netflix', 'spotify', 'disney', 'prime'],
      Healthcare: ['doctor', 'hospital', 'dentist', 'pharmacy', 'medicine', 'health', 'clinic', 'insurance', 'medical'],
      Investment: ['stocks', 'mutual fund', 'crypto', 'bitcoin', 'investment', 'sip', 'gold', 'share'],
      Education: ['course', 'udemy', 'coursera', 'book', 'school', 'college', 'fees', 'tutor'],
    };

    for (const [cat, keywords] of Object.entries(mappings)) {
      if (keywords.some(keyword => text.includes(keyword))) {
        return cat;
      }
    }
    return 'Others';
  };

  // Trigger auto category preview on input change
  useEffect(() => {
    if (description && (transCategory === 'Others' || transCategory === '')) {
      const suggested = getAiAutoCategorizePreview(description);
      if (suggested !== 'Others') {
        setTransCategory(suggested);
      }
    }
  }, [description]);

  const fetchTransactions = async () => {
    setLoading(true);
    try {
      const res = await API.get('/transactions', {
        params: {
          search,
          type,
          category,
          page: currentPage,
          limit: pageLimit,
        }
      });
      if (res.data.success) {
        setTransactions(res.data.transactions);
        setTotalPages(res.data.totalPages);
        setTotalRecords(res.data.totalRecords);
      }
    } catch (err) {
      console.error(err);
      showToast('Failed to fetch transactions.', 'danger');
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchTransactions();
  }, [currentPage, type, category]);

  // Debounced/Triggered Search
  const handleSearchClick = () => {
    setCurrentPage(1);
    fetchTransactions();
  };

  const resetForm = () => {
    setAmount('');
    setTransType('expense');
    setTransCategory('Others');
    setDescription('');
    setTransDate(new Date().toISOString().split('T')[0]);
    setSelectedTransaction(null);
  };

  // CRUD: Add Transaction
  const handleAddSubmit = async (e) => {
    e.preventDefault();
    if (!amount || !description) {
      showToast('Please specify amount and description.', 'warning');
      return;
    }

    try {
      const res = await API.post('/transactions', {
        amount: parseFloat(amount),
        type: transType,
        category: transCategory,
        description,
        date: transDate,
      });

      if (res.data.success) {
        showToast('Record added successfully!', 'success');
        
        // Show budget alert if returned by backend
        if (res.data.budgetAlert) {
          showToast(res.data.budgetAlert.message, res.data.budgetAlert.severity);
        }

        setShowAddModal(false);
        resetForm();
        fetchTransactions();
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to add record.', 'danger');
    }
  };

  // CRUD: Edit Transaction Dialog trigger
  const openEditModal = (t) => {
    setSelectedTransaction(t);
    setAmount(t.amount);
    setTransType(t.type);
    setTransCategory(t.category);
    setDescription(t.description);
    setTransDate(new Date(t.date).toISOString().split('T')[0]);
    setShowEditModal(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await API.put(`/transactions/${selectedTransaction._id}`, {
        amount: parseFloat(amount),
        type: transType,
        category: transCategory,
        description,
        date: transDate,
      });

      if (res.data.success) {
        showToast('Record updated successfully!', 'success');
        
        if (res.data.budgetAlert) {
          showToast(res.data.budgetAlert.message, res.data.budgetAlert.severity);
        }

        setShowEditModal(false);
        resetForm();
        fetchTransactions();
      }
    } catch (err) {
      showToast('Failed to update record.', 'danger');
    }
  };

  // CRUD: Delete Transaction
  const handleDeleteClick = async (id) => {
    if (!window.confirm('Are you sure you want to delete this record?')) return;
    
    try {
      const res = await API.delete(`/transactions/${id}`);
      if (res.data.success) {
        showToast('Record deleted successfully!', 'success');
        fetchTransactions();
      }
    } catch (err) {
      showToast('Failed to delete transaction.', 'danger');
    }
  };

  return (
    <div className={`min-h-screen flex flex-col font-sans transition-colors duration-300 ${
      darkMode ? 'bg-brand-darkBg text-slate-100' : 'bg-slate-50 text-slate-800'
    }`}>
      <Navbar onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} showMobileMenu={sidebarOpen} />

      <div className="flex flex-1">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        <main className="flex-1 p-4 sm:p-6 overflow-y-auto max-w-7xl mx-auto w-full flex flex-col gap-6">
          
          {/* Header section */}
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">Financial Transaction Log</h2>
              <p className={`text-[10px] sm:text-xs mt-1 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                Audit and log your daily income, expense outlays, and mock banking details
              </p>
            </div>
            
            <button
              onClick={() => {
                resetForm();
                setShowAddModal(true);
              }}
              className="btn-primary-glow flex items-center gap-1.5 text-[10px] font-bold py-2.5"
            >
              <Plus size={14} />
              <span>Log Entry</span>
            </button>
          </div>

          {/* Filtering Console */}
          <div className={`p-4 rounded-2xl border flex flex-col md:flex-row gap-3 items-center justify-between ${
            darkMode ? 'bg-brand-cardDark/40 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
          }`}>
            
            {/* Search Input bar */}
            <div className="relative w-full md:max-w-xs">
              <input
                type="text"
                placeholder="Search description..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className={`w-full pl-9 pr-4 py-2 rounded-xl text-xs border focus:outline-none transition-all ${
                  darkMode
                    ? 'bg-slate-950/60 border-slate-800 focus:border-indigo-500 text-white'
                    : 'bg-slate-50 border-slate-200 focus:border-indigo-600 text-slate-800'
                }`}
              />
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            </div>

            <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
              
              {/* Type Select */}
              <div className="flex items-center gap-1.5 text-xs w-full sm:w-auto">
                <span className="opacity-60 text-[10px] font-bold">Type:</span>
                <select
                  value={type}
                  onChange={(e) => { setType(e.target.value); setCurrentPage(1); }}
                  className={`px-3 py-1.5 rounded-xl border text-xs focus:outline-none ${
                    darkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-slate-100 border-slate-200'
                  }`}
                >
                  <option value="all">All Types</option>
                  <option value="income">Income</option>
                  <option value="expense">Expense</option>
                </select>
              </div>

              {/* Category Select */}
              <div className="flex items-center gap-1.5 text-xs w-full sm:w-auto">
                <span className="opacity-60 text-[10px] font-bold">Category:</span>
                <select
                  value={category}
                  onChange={(e) => { setCategory(e.target.value); setCurrentPage(1); }}
                  className={`px-3 py-1.5 rounded-xl border text-xs focus:outline-none ${
                    darkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-slate-100 border-slate-200'
                  }`}
                >
                  <option value="all">All Categories</option>
                  {categoriesList.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              {/* Trigger Filter */}
              <button
                onClick={handleSearchClick}
                className="w-full sm:w-auto px-4 py-2 rounded-xl bg-indigo-600/10 hover:bg-indigo-600 text-indigo-400 hover:text-white font-bold text-xs flex items-center justify-center gap-1.5 border border-indigo-500/20 transition-all active:scale-95"
              >
                <Filter size={12} />
                <span>Search</span>
              </button>

            </div>

          </div>

          {/* Transactions Table List */}
          <div className={`border rounded-2xl overflow-hidden ${
            darkMode ? 'bg-[#0c1221]/50 border-slate-800/80' : 'bg-white border-slate-200 shadow-sm'
          }`}>
            {loading ? (
              <div className="py-20 flex flex-col items-center justify-center gap-2">
                <div className="w-8 h-8 rounded-full border-4 border-indigo-500/20 border-t-indigo-500 animate-spin"></div>
                <p className="text-[10px] text-slate-400 font-bold tracking-wide">Syncing ledgers...</p>
              </div>
            ) : transactions.length > 0 ? (
              <div className="overflow-x-auto w-full">
                <table className="w-full text-left text-xs border-collapse">
                  
                  {/* Table head */}
                  <thead>
                    <tr className={`border-b text-[10px] font-bold tracking-widest uppercase ${
                      darkMode ? 'bg-slate-900/50 border-slate-800 text-slate-400' : 'bg-slate-50 border-slate-200 text-slate-500'
                    }`}>
                      <th className="p-4">Date</th>
                      <th className="p-4">Description</th>
                      <th className="p-4">Category</th>
                      <th className="p-4">Type</th>
                      <th className="p-4">Amount</th>
                      <th className="p-4 text-center">Actions</th>
                    </tr>
                  </thead>

                  {/* Table body */}
                  <tbody className="divide-y divide-slate-500/10">
                    {transactions.map((t) => {
                      const isInc = t.type === 'income';
                      return (
                        <tr 
                          key={t._id} 
                          className={`hover:bg-slate-500/5 transition-colors ${
                            t.isBankSynced ? 'bg-cyan-950/5' : ''
                          }`}
                        >
                          <td className="p-4 font-mono text-[11px]">
                            {new Date(t.date).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                          </td>
                          <td className="p-4">
                            <div className="flex items-center gap-1.5">
                              <span className="font-bold">{t.description}</span>
                              {t.isBankSynced && (
                                <span 
                                  title="Synced automatically from linked bank accounts" 
                                  className="text-[8px] font-bold bg-cyan-600/20 text-cyan-400 px-1.5 py-0.5 rounded border border-cyan-500/20 flex items-center gap-0.5"
                                >
                                  <Landmark size={8} />
                                  <span>Vault</span>
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="p-4 font-medium opacity-90">{t.category}</td>
                          <td className="p-4">
                            <span className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold tracking-wide uppercase ${
                              isInc ? 'bg-emerald-500/10 text-emerald-400' : 'bg-slate-500/10 text-slate-400'
                            }`}>
                              {t.type}
                            </span>
                          </td>
                          <td className={`p-4 font-extrabold ${
                            isInc ? 'text-emerald-400' : darkMode ? 'text-white' : 'text-slate-800'
                          }`}>
                            {isInc ? '+' : '-'}Rs. {t.amount.toLocaleString()}
                          </td>
                          <td className="p-4 flex items-center justify-center gap-1">
                            <button
                              onClick={() => openEditModal(t)}
                              className="p-1.5 rounded-lg hover:bg-slate-500/10 text-slate-400 hover:text-white transition-colors"
                              title="Edit record"
                            >
                              <Edit3 size={13} />
                            </button>
                            <button
                              onClick={() => handleDeleteClick(t._id)}
                              className="p-1.5 rounded-lg hover:bg-rose-500/10 text-slate-400 hover:text-rose-500 transition-colors"
                              title="Delete record"
                            >
                              <Trash2 size={13} />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>

                </table>
              </div>
            ) : (
              <div className="py-16 text-center flex flex-col items-center gap-2">
                <span className="text-2xl">🗒️</span>
                <p className="text-slate-400 text-xs font-bold leading-normal">No transaction entries found matching these conditions.</p>
                <p className="text-[10px] text-slate-500 max-w-xs leading-normal">Sync with mock vaults or add records manually to populate.</p>
              </div>
            )}

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className={`p-4 flex items-center justify-between border-t text-[10px] font-bold ${
                darkMode ? 'border-slate-800 bg-slate-950/20' : 'border-slate-200 bg-slate-50'
              }`}>
                <span className="opacity-60">Total matching records: {totalRecords}</span>
                
                <div className="flex items-center gap-1.5">
                  <button
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage(currentPage - 1)}
                    className="p-1.5 rounded-lg border hover:bg-slate-500/10 disabled:opacity-30 transition-all border-slate-500/10"
                  >
                    <ChevronLeft size={12} />
                  </button>
                  <span>Page {currentPage} of {totalPages}</span>
                  <button
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage(currentPage + 1)}
                    className="p-1.5 rounded-lg border hover:bg-slate-500/10 disabled:opacity-30 transition-all border-slate-500/10"
                  >
                    <ChevronRight size={12} />
                  </button>
                </div>
              </div>
            )}
          </div>

        </main>
      </div>

      {/* --- ADD TRANSACTION MODAL DIALOG --- */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className={`w-full max-w-md p-6 rounded-3xl border shadow-2xl transition-all text-left ${
            darkMode ? 'bg-brand-cardDark text-white border-slate-800' : 'bg-white text-slate-800 border-slate-200'
          }`}>
            <div className="flex items-center justify-between border-b border-slate-500/10 pb-3 mb-4">
              <h3 className="font-extrabold text-sm flex items-center gap-1.5">
                <span>Add Record Entry</span>
              </h3>
              <button onClick={() => setShowAddModal(false)} className="p-1.5 rounded-lg hover:bg-slate-500/10 text-slate-400">
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="flex flex-col gap-4">
              
              {/* Amount & Type row */}
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[9px] font-bold uppercase tracking-widest text-slate-400">Amount (Rs.)</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className={`px-3 py-2 rounded-xl text-xs border focus:outline-none ${
                      darkMode ? 'bg-slate-950/60 border-slate-800 text-white' : 'bg-slate-100 border-slate-200'
                    }`}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[9px] font-bold uppercase tracking-widest text-slate-400">Type</label>
                  <select
                    value={transType}
                    onChange={(e) => setTransType(e.target.value)}
                    className={`px-3 py-2 rounded-xl text-xs border focus:outline-none ${
                      darkMode ? 'bg-slate-950/60 border-slate-800 text-white' : 'bg-slate-100 border-slate-200'
                    }`}
                  >
                    <option value="expense">Expense</option>
                    <option value="income">Income</option>
                  </select>
                </div>
              </div>

              {/* Description Input Bar */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[9px] font-bold uppercase tracking-widest text-slate-400">Description</label>
                <input
                  type="text"
                  placeholder="e.g. Zomato Dinner (Food)"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className={`px-3 py-2 rounded-xl text-xs border focus:outline-none ${
                    darkMode ? 'bg-slate-950/60 border-slate-800 text-white' : 'bg-slate-100 border-slate-200'
                  }`}
                />
              </div>

              {/* Category selector + AI indicator preview */}
              <div className="flex flex-col gap-1.5 relative">
                <div className="flex justify-between items-center">
                  <label className="text-[9px] font-bold uppercase tracking-widest text-slate-400">Category Sector</label>
                  {description && (
                    <span className="text-[8px] font-bold bg-indigo-500/20 text-indigo-400 px-2 py-0.5 rounded-full flex items-center gap-0.5 animate-pulse">
                      <Sparkles size={8} />
                      <span>AI auto-categorizer active</span>
                    </span>
                  )}
                </div>
                <select
                  value={transCategory}
                  onChange={(e) => setTransCategory(e.target.value)}
                  className={`px-3 py-2 rounded-xl text-xs border focus:outline-none ${
                    darkMode ? 'bg-slate-950/60 border-slate-800 text-white' : 'bg-slate-100 border-slate-200'
                  }`}
                >
                  {categoriesList.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              {/* Date Input */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[9px] font-bold uppercase tracking-widest text-slate-400">Date</label>
                <input
                  type="date"
                  value={transDate}
                  onChange={(e) => setTransDate(e.target.value)}
                  className={`px-3 py-2 rounded-xl text-xs border focus:outline-none ${
                    darkMode ? 'bg-slate-950/60 border-slate-800 text-white' : 'bg-slate-100 border-slate-200'
                  }`}
                />
              </div>

              <button type="submit" className="btn-primary-glow text-xs py-2.5 mt-2 flex items-center justify-center gap-1.5">
                <span>Save Transaction</span>
              </button>

            </form>
          </div>
        </div>
      )}

      {/* --- EDIT TRANSACTION MODAL DIALOG --- */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className={`w-full max-w-md p-6 rounded-3xl border shadow-2xl transition-all text-left ${
            darkMode ? 'bg-brand-cardDark text-white border-slate-800' : 'bg-white text-slate-800 border-slate-200'
          }`}>
            <div className="flex items-center justify-between border-b border-slate-500/10 pb-3 mb-4">
              <h3 className="font-extrabold text-sm">Modify Record</h3>
              <button onClick={() => setShowEditModal(false)} className="p-1.5 rounded-lg hover:bg-slate-500/10 text-slate-400">
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="flex flex-col gap-4">
              
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[9px] font-bold uppercase tracking-widest text-slate-400">Amount (Rs.)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className={`px-3 py-2 rounded-xl text-xs border focus:outline-none ${
                      darkMode ? 'bg-slate-950/60 border-slate-800 text-white' : 'bg-slate-100 border-slate-200'
                    }`}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[9px] font-bold uppercase tracking-widest text-slate-400">Type</label>
                  <select
                    value={transType}
                    onChange={(e) => setTransType(e.target.value)}
                    className={`px-3 py-2 rounded-xl text-xs border focus:outline-none ${
                      darkMode ? 'bg-slate-950/60 border-slate-800 text-white' : 'bg-slate-100 border-slate-200'
                    }`}
                  >
                    <option value="expense">Expense</option>
                    <option value="income">Income</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[9px] font-bold uppercase tracking-widest text-slate-400">Description</label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className={`px-3 py-2 rounded-xl text-xs border focus:outline-none ${
                    darkMode ? 'bg-slate-950/60 border-slate-800 text-white' : 'bg-slate-100 border-slate-200'
                  }`}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[9px] font-bold uppercase tracking-widest text-slate-400">Category Sector</label>
                <select
                  value={transCategory}
                  onChange={(e) => setTransCategory(e.target.value)}
                  className={`px-3 py-2 rounded-xl text-xs border focus:outline-none ${
                    darkMode ? 'bg-slate-950/60 border-slate-800 text-white' : 'bg-slate-100 border-slate-200'
                  }`}
                >
                  {categoriesList.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[9px] font-bold uppercase tracking-widest text-slate-400">Date</label>
                <input
                  type="date"
                  value={transDate}
                  onChange={(e) => setTransDate(e.target.value)}
                  className={`px-3 py-2 rounded-xl text-xs border focus:outline-none ${
                    darkMode ? 'bg-slate-950/60 border-slate-800 text-white' : 'bg-slate-100 border-slate-200'
                  }`}
                />
              </div>

              <button type="submit" className="btn-accent-glow text-xs py-2.5 mt-2 flex items-center justify-center">
                <span>Update Record</span>
              </button>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default Transactions;
