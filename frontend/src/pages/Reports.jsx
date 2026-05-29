import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { useTheme } from '../context/ThemeContext';
import API from '../services/api';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import { 
  FileText, 
  Table, 
  Sparkles,
  Download,
  AlertTriangle,
  BookmarkCheck
} from 'lucide-react';

const Reports = () => {
  const { darkMode } = useTheme();
  const { showToast } = useNotifications();

  // Layout states
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(null); // 'pdf' or 'excel'

  // Data states
  const [reportData, setReportData] = useState({
    totalIncome: 0,
    totalExpense: 0,
    netSurplus: 0,
    categoryBreakdown: [],
    weeklyExpenses: [],
  });

  const [healthScore, setHealthScore] = useState({
    healthScore: 50,
    rating: 'Fair',
    ratingColor: '#fbbf24',
    ratingAdvice: '',
    metrics: {
      savingsRate: 0,
      budgetsChecked: 0,
      budgetsExceeded: 0,
      activeSavingsGoals: 0,
    }
  });

  const fetchReportsFeeds = async () => {
    setLoading(true);
    try {
      const analyticsRes = await API.get('/reports/analytics');
      if (analyticsRes.data.success) {
        setReportData(analyticsRes.data);
      }

      const scoreRes = await API.get('/reports/health-score');
      if (scoreRes.data.success) {
        setHealthScore(scoreRes.data);
      }
    } catch (err) {
      console.error(err);
      showToast('Error syncing reports log.', 'danger');
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchReportsFeeds();
  }, []);

  // SECURE DYNAMIC FILE DOWNLOAD SCRIPT (Attaches JWT Token automatically!)
  const triggerSecureDownload = async (format) => {
    setDownloading(format);
    showToast(`Compiling and building secure ${format.toUpperCase()} ledger...`, 'info');

    try {
      const endpoint = format === 'pdf' ? '/reports/export/pdf' : '/reports/export/excel';
      const fileExtension = format === 'pdf' ? 'pdf' : 'xlsx';
      const contentType = format === 'pdf' ? 'application/pdf' : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

      // Call API using blob response type to catch raw file stream
      const response = await API.get(endpoint, {
        responseType: 'blob',
      });

      // Build file URL inside browser memory
      const blob = new Blob([response.data], { type: contentType });
      const blobUrl = window.URL.createObjectURL(blob);

      // Create a temporary clicking anchor link
      const anchor = document.createElement('a');
      anchor.href = blobUrl;
      anchor.setAttribute('download', `financial_report_${Date.now()}.${fileExtension}`);
      document.body.appendChild(anchor);
      anchor.click();

      // Clean up DOM references
      document.body.removeChild(anchor);
      window.URL.revokeObjectURL(blobUrl);

      showToast(`${format.toUpperCase()} downloaded successfully!`, 'success');
    } catch (err) {
      console.error(err);
      showToast(`Failed to generate and download ${format.toUpperCase()} ledger.`, 'danger');
    }
    setDownloading(null);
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
              <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">Audit Reports & Exports</h2>
              <p className={`text-[10px] sm:text-xs mt-1 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                Compile official financial ledgers, audit outlays, and trigger dynamic PDF and Excel sheets
              </p>
            </div>
          </div>

          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center gap-2">
              <div className="w-8 h-8 rounded-full border-4 border-indigo-500/20 border-t-indigo-500 animate-spin"></div>
              <p className="text-[10px] text-slate-400 font-bold tracking-wide animate-pulse">Aggregating records...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Left & Middle Column: Category distribution table list (Span 2) */}
              <div className="lg:col-span-2 flex flex-col gap-5">
                
                {/* Outlays tabular logs */}
                <div className={`p-5 rounded-3xl border ${
                  darkMode ? 'bg-brand-cardDark/40 border-slate-800/80' : 'bg-white border-slate-200 shadow-sm'
                }`}>
                  <h3 className="font-extrabold text-sm border-b border-slate-500/10 pb-3 mb-4">
                    Category Audit Outlays
                  </h3>

                  <div className="overflow-x-auto w-full">
                    <table className="w-full text-xs text-left">
                      <thead>
                        <tr className={`border-b text-[9px] uppercase tracking-wider font-extrabold opacity-60 ${
                          darkMode ? 'text-slate-400' : 'text-slate-500'
                        }`}>
                          <th className="pb-3">Sector</th>
                          <th className="pb-3">Spent Amount</th>
                          <th className="pb-3 text-right">Distribution</th>
                        </tr>
                      </thead>
                      
                      <tbody className="divide-y divide-slate-500/10">
                        {reportData.categoryBreakdown.length > 0 ? (
                          reportData.categoryBreakdown.map((row, idx) => (
                            <tr key={idx} className="hover:bg-slate-500/5 transition-colors">
                              <td className="py-3 font-bold">{row.name}</td>
                              <td className="py-3 font-extrabold text-slate-300">
                                Rs. {row.value.toLocaleString()}
                              </td>
                              <td className="py-3 text-right font-extrabold text-indigo-400">
                                {row.percentage}%
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan="3" className="py-10 text-center text-slate-500">
                              No expense records registered in database.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Sub audit aggregates */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-sans">
                  
                  <div className={`p-4 rounded-2xl border ${
                    darkMode ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-200'
                  }`}>
                    <span className="text-slate-500 text-[9px] font-bold block uppercase">Savings Margin</span>
                    <span className={`font-extrabold text-sm block mt-1 ${
                      reportData.netSurplus >= 0 ? 'text-emerald-400' : 'text-rose-500'
                    }`}>
                      Rs. {reportData.netSurplus.toLocaleString()}
                    </span>
                  </div>

                  <div className={`p-4 rounded-2xl border ${
                    darkMode ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-200'
                  }`}>
                    <span className="text-slate-500 text-[9px] font-bold block uppercase">Savings Rate</span>
                    <span className="font-extrabold text-sm block mt-1 text-cyan-400">
                      {healthScore.metrics.savingsRate}% MTD
                    </span>
                  </div>

                  <div className={`p-4 rounded-2xl border ${
                    darkMode ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-200'
                  }`}>
                    <span className="text-slate-500 text-[9px] font-bold block uppercase">Budget Warnings</span>
                    <span className={`font-extrabold text-sm block mt-1 ${
                      healthScore.metrics.budgetsExceeded > 0 ? 'text-rose-400 animate-pulse' : 'text-emerald-400'
                    }`}>
                      {healthScore.metrics.budgetsExceeded} Cap Exceeded
                    </span>
                  </div>

                </div>

              </div>

              {/* Right Column: PDF/Excel Downloader triggers (Span 1) */}
              <div className="flex flex-col gap-6">
                
                {/* Downloader Trigger Buttons Panel */}
                <div className={`p-5 rounded-3xl border flex flex-col gap-4 ${
                  darkMode ? 'bg-brand-cardDark/40 border-slate-800/80' : 'bg-white border-slate-200'
                }`}>
                  
                  <div className="flex items-center gap-1.5 border-b border-slate-500/10 pb-3 mb-1">
                    <BookmarkCheck size={14} className="text-cyan-400" />
                    <span className="font-bold text-xs">Exporters Registry</span>
                  </div>

                  <p className="text-[10px] text-slate-500 leading-relaxed">
                    Download complete transaction ledgers. These exports contain full column layouts, dates, categories, descriptions, amounts, and automatic sum worksheets.
                  </p>

                  <div className="flex flex-col gap-2.5">
                    
                    {/* PDF trigger */}
                    <button
                      onClick={() => triggerSecureDownload('pdf')}
                      disabled={downloading !== null}
                      className="w-full flex items-center justify-between p-3 rounded-2xl border border-slate-800 bg-[#0a0e1a]/60 hover:border-rose-500/30 transition-all group select-none active:scale-[0.98] disabled:opacity-50 text-left text-xs"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl bg-rose-500/10 text-rose-400 flex items-center justify-center shrink-0">
                          <FileText size={16} />
                        </div>
                        <div>
                          <span className="font-extrabold block">PDF Audit Report</span>
                          <span className="text-[8px] text-slate-500">Official tabular audit records</span>
                        </div>
                      </div>
                      <div className="p-1 rounded bg-slate-800/40 group-hover:bg-rose-500/10 group-hover:text-rose-400 text-slate-500">
                        {downloading === 'pdf' ? (
                          <span className="w-3 h-3 rounded-full border border-slate-400 border-t-white animate-spin block"></span>
                        ) : (
                          <Download size={12} />
                        )}
                      </div>
                    </button>

                    {/* Excel trigger */}
                    <button
                      onClick={() => triggerSecureDownload('excel')}
                      disabled={downloading !== null}
                      className="w-full flex items-center justify-between p-3 rounded-2xl border border-slate-800 bg-[#0a0e1a]/60 hover:border-emerald-500/30 transition-all group select-none active:scale-[0.98] disabled:opacity-50 text-left text-xs"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0">
                          <Table size={16} />
                        </div>
                        <div>
                          <span className="font-extrabold block">Excel Spreadsheet</span>
                          <span className="text-[8px] text-slate-500">Fully structured column formulas</span>
                        </div>
                      </div>
                      <div className="p-1 rounded bg-slate-800/40 group-hover:bg-emerald-500/10 group-hover:text-emerald-400 text-slate-500">
                        {downloading === 'excel' ? (
                          <span className="w-3 h-3 rounded-full border border-slate-400 border-t-white animate-spin block"></span>
                        ) : (
                          <Download size={12} />
                        )}
                      </div>
                    </button>

                  </div>

                </div>

                {/* Score Summary Gauge */}
                <div className={`p-5 rounded-3xl border flex flex-col gap-4 text-left ${
                  darkMode ? 'bg-brand-cardDark/40 border-slate-800' : 'bg-white border-slate-200'
                }`}>
                  <div className="flex items-center gap-1.5">
                    <Sparkles size={14} className="text-indigo-400 animate-pulse" />
                    <span className="font-extrabold text-xs">AI Advisor Assessment</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div 
                      className="h-full rounded-full transition-all duration-500" 
                      style={{ 
                        width: `${healthScore.healthScore}%`, 
                        backgroundColor: healthScore.ratingColor 
                      }}
                    ></div>
                  </div>
                  <p className="text-[10px] text-slate-400 leading-normal">
                    Assess rating: <strong style={{ color: healthScore.ratingColor }}>{healthScore.rating} ({healthScore.healthScore} Pts)</strong>. 
                    {healthScore.ratingAdvice}
                  </p>
                </div>

              </div>

            </div>
          )}

        </main>
      </div>

    </div>
  );
};

export default Reports;
