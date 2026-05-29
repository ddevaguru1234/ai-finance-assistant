import React, { createContext, useContext, useState, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

const NotificationContext = createContext();

export const NotificationProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  // Trigger floating alert
  const showToast = useCallback((message, severity = 'info') => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, message, severity }]);

    // Auto dismiss after 4.5 seconds
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <NotificationContext.Provider value={{ showToast, dismissToast, toasts }}>
      {children}
      
      {/* Toast Overlay Portal Container */}
      <div className="fixed bottom-5 right-5 z-[9999] flex flex-col gap-3 w-full max-w-sm pointer-events-none">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, y: 50, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.85, transition: { duration: 0.2 } }}
              transition={{ type: 'spring', stiffness: 300, damping: 25 }}
              className={`p-4 rounded-xl shadow-xl flex items-start justify-between pointer-events-auto border backdrop-blur-md transition-all ${
                toast.severity === 'success'
                  ? 'bg-emerald-950/90 text-emerald-200 border-emerald-500/30'
                  : toast.severity === 'danger'
                  ? 'bg-rose-950/90 text-rose-200 border-rose-500/30 shadow-[0_0_15px_rgba(239,68,68,0.2)]'
                  : toast.severity === 'warning'
                  ? 'bg-amber-950/90 text-amber-200 border-amber-500/30 shadow-[0_0_15px_rgba(245,158,11,0.15)]'
                  : 'bg-indigo-950/90 text-indigo-200 border-indigo-500/30'
              }`}
            >
              <div className="flex gap-2">
                <span className="text-xl mt-0.5 select-none">
                  {toast.severity === 'success' && '✨'}
                  {toast.severity === 'danger' && '⚠️'}
                  {toast.severity === 'warning' && '⏳'}
                  {toast.severity === 'info' && '💡'}
                </span>
                <p className="text-sm font-medium leading-relaxed pr-2">{toast.message}</p>
              </div>
              <button
                onClick={() => dismissToast(toast.id)}
                className="text-xs font-bold text-slate-400 hover:text-white bg-slate-800/40 hover:bg-slate-800/80 px-2 py-0.5 rounded transition-all active:scale-90"
              >
                ✕
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};
