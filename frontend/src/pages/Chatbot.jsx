import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { useTheme } from '../context/ThemeContext';
import API from '../services/api';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import { 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip 
} from 'recharts';
import { 
  Send, 
  Sparkles, 
  Trash2, 
  TrendingUp, 
  CircleDot,
  User,
  ArrowRight
} from 'lucide-react';

const Chatbot = () => {
  const { darkMode } = useTheme();
  const { showToast } = useNotifications();

  // Sidebar Layout States
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [sending, setSending] = useState(false);

  const messagesEndRef = useRef(null);

  // Quick suggestion chips
  const suggestions = [
    { text: 'How much did I spend this month?', icon: '💰' },
    { text: 'What is my biggest expense category?', icon: '⚡' },
    { text: 'Show my spending trends', icon: '📊' },
    { text: 'How can I save more money?', icon: '💡' }
  ];

  const fetchChatLogs = async () => {
    try {
      const res = await API.get('/chat');
      if (res.data.success) {
        setMessages(res.data.messages);
      }
    } catch (err) {
      console.error(err);
      showToast('Failed to load chat history.', 'danger');
    }
  };

  useEffect(() => {
    fetchChatLogs();
  }, []);

  // Scroll to bottom on updates
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const handleSend = async (messageText) => {
    const textToSend = messageText || inputValue;
    if (!textToSend || textToSend.trim() === '') return;

    setInputValue('');
    setSending(true);

    // Optimistically insert user's message
    const tempUserMsg = {
      _id: `temp-${Date.now()}`,
      role: 'user',
      content: textToSend,
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, tempUserMsg]);

    try {
      const res = await API.post('/chat', { message: textToSend });
      if (res.data.success) {
        // Replace chat logs with actual synchronized backend logs (which contains metadata)
        fetchChatLogs();
      }
    } catch (err) {
      showToast('AI Chatbot is temporarily slow. Try again.', 'danger');
    }
    setSending(false);
  };

  // Reset conversation logs
  const handleClearHistory = async () => {
    if (!window.confirm('Reset your entire AI advisor conversation logs?')) return;
    try {
      const res = await API.delete('/chat');
      if (res.data.success) {
        showToast('Chat history successfully reset!', 'success');
        fetchChatLogs();
      }
    } catch (err) {
      showToast('Clear action failed.', 'danger');
    }
  };

  // Render Inline dynamic Recharts within chat bubble
  const renderInlineChart = (meta) => {
    if (!meta || !meta.chartType || !meta.chartData || meta.chartData.length === 0) return null;

    const CHART_COLORS = ['#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#3b82f6'];

    return (
      <div className={`mt-3 p-3 rounded-xl border w-full max-w-[280px] sm:max-w-xs h-40 ${
        darkMode ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200 shadow-inner'
      }`}>
        <span className="text-[8px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
          Simulated AI Chart Fulfill
        </span>
        <ResponsiveContainer width="100%" height="90%">
          {meta.chartType === 'pie' ? (
            <PieChart>
              <Pie
                data={meta.chartData}
                cx="50%"
                cy="50%"
                innerRadius={25}
                outerRadius={45}
                paddingAngle={2}
                dataKey="value"
              >
                {meta.chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(v) => `Rs. ${v}`} contentStyle={{ fontSize: 9 }} />
            </PieChart>
          ) : (
            <BarChart data={meta.chartData} margin={{ left: -30, right: 0, top: 5, bottom: 0 }}>
              <XAxis dataKey="name" tick={{ fontSize: 8, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 8, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <Tooltip formatter={(v) => `Rs. ${v}`} contentStyle={{ fontSize: 9 }} />
              <Bar dataKey={meta.chartData[0].amount !== undefined ? 'amount' : 'Spent'} fill="#6366f1" radius={[4, 4, 0, 0]} />
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>
    );
  };

  return (
    <div className={`min-h-screen flex flex-col font-sans transition-colors duration-300 ${
      darkMode ? 'bg-brand-darkBg text-slate-100' : 'bg-slate-50 text-slate-800'
    }`}>
      <Navbar onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} showMobileMenu={sidebarOpen} />

      <div className="flex flex-1">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        <main className="flex-1 p-4 sm:p-6 flex flex-col max-w-5xl mx-auto w-full h-[calc(100vh-64px)] justify-between">
          
          {/* Top Panel Header */}
          <div className="flex items-center justify-between border-b border-slate-500/10 pb-3 mb-4 shrink-0">
            <div className="flex items-center gap-2 text-left">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-white shadow-md">
                <Sparkles size={16} />
              </div>
              <div>
                <h3 className="font-extrabold text-sm">Virtual NLP AI Advisor</h3>
                <p className="text-[10px] text-slate-400">Ask questions about your dynamic transaction aggregates</p>
              </div>
            </div>
            
            <button
              onClick={handleClearHistory}
              className={`p-2 rounded-xl border flex items-center gap-1 text-[9px] font-bold transition-all ${
                darkMode
                  ? 'bg-slate-900/40 border-slate-800 text-slate-400 hover:bg-slate-800 hover:text-white'
                  : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-100 hover:text-slate-900 shadow-sm'
              }`}
              title="Reset Chat Session"
            >
              <Trash2 size={12} />
              <span>Reset Chat</span>
            </button>
          </div>

          {/* Messages Logs Frame (Fluid height flex-1) */}
          <div className={`flex-1 rounded-3xl border p-4 sm:p-5 flex flex-col gap-4 overflow-y-auto mb-4 ${
            darkMode ? 'bg-brand-cardDark/35 border-slate-800/80' : 'bg-white border-slate-200 shadow-[0_4px_20px_rgba(0,0,0,0.02)]'
          }`}>
            
            {messages.map((m) => {
              const isAi = m.role === 'model' || m.role === 'assistant';
              return (
                <div 
                  key={m._id}
                  className={`flex gap-3 text-xs text-left max-w-[85%] ${
                    isAi ? 'self-start' : 'self-end flex-row-reverse'
                  }`}
                >
                  {/* Avatar Icon */}
                  <div className={`w-7 h-7 rounded-xl flex items-center justify-center font-bold text-[10px] shrink-0 uppercase select-none ${
                    isAi 
                      ? 'bg-gradient-to-tr from-indigo-500 to-purple-500 text-white shadow-md' 
                      : 'bg-slate-700 text-slate-200'
                  }`}>
                    {isAi ? '🤖' : <User size={12} />}
                  </div>

                  {/* Message Bubble text content */}
                  <div className={`p-3.5 rounded-2xl flex flex-col gap-1 border leading-relaxed leading-normal ${
                    isAi
                      ? darkMode
                        ? 'bg-[#0f1526]/85 border-slate-800 text-slate-100'
                        : 'bg-indigo-50/70 border-indigo-100 text-slate-800'
                      : darkMode
                      ? 'bg-indigo-600 border-indigo-500/20 text-white shadow-glow-primary'
                      : 'bg-indigo-600 border-indigo-500 text-white'
                  }`}>
                    
                    {/* Render message formatting support */}
                    <div className="whitespace-pre-line text-[11px] sm:text-xs">
                      {m.content}
                    </div>

                    {/* Inline Chart rendering inside bubble */}
                    {isAi && m.metadata && renderInlineChart(m.metadata)}

                    <span className="text-[8px] opacity-40 self-end mt-1 font-medium">
                      {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>

                </div>
              );
            })}

            {/* AI Typing Simulator Indicator */}
            {sending && (
              <div className="flex gap-3 text-xs self-start items-center">
                <div className="w-7 h-7 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-500 text-white flex items-center justify-center font-bold text-[10px] shrink-0">
                  🤖
                </div>
                <div className={`p-3 rounded-2xl border flex gap-1 items-center ${
                  darkMode ? 'bg-[#0f1526]/85 border-slate-800' : 'bg-indigo-50/70 border-indigo-100'
                }`}>
                  <CircleDot size={10} className="text-indigo-400 animate-ping" />
                  <span className="text-[10px] text-slate-400 animate-pulse font-bold pr-1">Advisor is thinking...</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Clickable Quick Suggestion Chips */}
          <div className="flex flex-wrap gap-2 mb-3 shrink-0 text-left">
            {suggestions.map((chip, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(chip.text)}
                disabled={sending}
                className={`px-3 py-1.5 rounded-full border text-[10px] font-bold tracking-wide flex items-center gap-1 cursor-pointer hover:scale-[1.01] transition-all active:scale-95 disabled:opacity-50 select-none ${
                  darkMode
                    ? 'bg-slate-900/60 border-slate-800 text-slate-300 hover:border-slate-700 hover:text-white'
                    : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-100 hover:text-slate-900 shadow-sm'
                }`}
              >
                <span>{chip.icon}</span>
                <span>{chip.text}</span>
              </button>
            ))}
          </div>

          {/* Form input controls (Capped height shrink-0) */}
          <form 
            onSubmit={(e) => { e.preventDefault(); handleSend(); }}
            className={`p-2 rounded-2xl border flex gap-2 items-center shrink-0 ${
              darkMode ? 'bg-slate-900/60 border-slate-800 focus-within:border-indigo-500' : 'bg-white border-slate-200 focus-within:border-indigo-600 shadow-sm'
            }`}
          >
            <input
              type="text"
              placeholder="Ask a question (e.g. 'How much did I spend this month?')..."
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              disabled={sending}
              className={`w-full bg-transparent pl-3 text-xs focus:outline-none ${
                darkMode ? 'text-white placeholder-slate-500' : 'text-slate-800 placeholder-slate-400'
              }`}
            />
            <button
              type="submit"
              disabled={!inputValue.trim() || sending}
              className="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center text-white disabled:opacity-40 transition-all shrink-0 hover:scale-105 active:scale-95"
            >
              <Send size={14} />
            </button>
          </form>

        </main>
      </div>

    </div>
  );
};

export default Chatbot;
