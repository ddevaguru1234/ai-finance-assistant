import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { motion } from 'framer-motion';
import { ShieldCheck, Info } from 'lucide-react';

const OtpVerification = () => {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [devOtp, setDevOtp] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const { verifyOtp, user } = useAuth();
  const { showToast } = useNotifications();
  const navigate = useNavigate();

  // Retrieve dynamic sandbox OTP code from session storage
  useEffect(() => {
    const savedOtp = sessionStorage.getItem('devOtp');
    if (savedOtp) {
      setDevOtp(savedOtp);
    }
  }, []);

  // Handle segmented text inputs
  const handleChange = (element, index) => {
    if (isNaN(element.value)) return false;

    setOtp([...otp.map((d, idx) => (idx === index ? element.value : d))]);

    // Move to next input box automatically
    if (element.nextSibling && element.value !== '') {
      element.nextSibling.focus();
    }
  };

  const handleKeyDown = (e, index) => {
    // Backspace: move focus backwards
    if (e.key === 'Backspace') {
      if (otp[index] === '' && e.target.previousSibling) {
        e.target.previousSibling.focus();
      }
    }
  };

  const handleAutoFillDevOtp = () => {
    if (devOtp) {
      const split = devOtp.split('');
      if (split.length === 6) {
        setOtp(split);
        showToast('Dev OTP Auto-filled!', 'info');
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const joinedOtp = otp.join('');
    
    if (joinedOtp.length !== 6) {
      setErrorMsg('Please enter all 6 digits of the OTP');
      return;
    }

    setLoading(true);
    setErrorMsg(null);

    const result = await verifyOtp(joinedOtp);
    if (result.success) {
      sessionStorage.removeItem('devOtp'); // clean up
      showToast('Multi-factor Authentication Verified!', 'success');
      navigate('/dashboard');
    } else {
      setErrorMsg(result.message);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#070b13] flex items-center justify-center p-6 relative">
      
      {/* Decorative blurs */}
      <div className="absolute top-[20%] left-[20%] w-[35vw] h-[35vw] rounded-full bg-indigo-500/5 blur-[100px] pointer-events-none"></div>
      <div className="absolute bottom-[20%] right-[20%] w-[35vw] h-[35vw] rounded-full bg-cyan-500/5 blur-[100px] pointer-events-none"></div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-md p-6 sm:p-8 rounded-3xl border border-slate-800/80 bg-brand-cardDark/40 backdrop-blur-xl shadow-2xl relative z-10 text-left"
      >
        <div className="flex flex-col items-center gap-2 mb-6 text-center">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-cyan-500 to-indigo-500 flex items-center justify-center text-white font-extrabold text-lg shadow-[0_0_15px_rgba(6,182,212,0.4)]">
            <ShieldCheck size={24} />
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight mt-2">MFA OTP Verification</h2>
          <p className="text-[11px] text-slate-400">A security check is required to authorize the console session</p>
        </div>

        {/* --- DEVELOEPR SANDBOX HINT BANNER --- */}
        {devOtp && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={handleAutoFillDevOtp}
            className="mb-6 p-3 rounded-xl bg-cyan-950/50 border border-cyan-500/30 text-cyan-200 text-xs flex flex-col gap-1 cursor-pointer hover:border-cyan-400/50 transition-all select-none shadow-[0_0_15px_rgba(6,182,212,0.15)] animate-pulse-slow"
          >
            <div className="flex items-center gap-1.5 font-bold uppercase text-[9px] text-cyan-400">
              <Info size={12} />
              <span>Developer Sandbox Guide</span>
            </div>
            <p className="text-[10px] leading-relaxed">
              We generated verification code <strong className="text-white text-xs">{devOtp}</strong>. 
              <span className="block mt-1 font-bold underline hover:text-white">Tap this banner to auto-fill the form instantly!</span>
            </p>
          </motion.div>
        )}

        {errorMsg && (
          <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs text-center">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          
          {/* Segmented Inputs */}
          <div className="flex justify-center gap-2 sm:gap-3">
            {otp.map((data, index) => (
              <input
                key={index}
                type="text"
                name="otp"
                maxLength="1"
                value={data}
                onChange={(e) => handleChange(e.target, index)}
                onKeyDown={(e) => handleKeyDown(e, index)}
                onFocus={(e) => e.target.select()}
                className="w-10 h-12 text-center text-lg font-extrabold rounded-xl border border-slate-800 bg-[#0b0f19]/70 text-slate-100 focus:border-cyan-400 focus:outline-none transition-all shadow-inner"
              />
            ))}
          </div>

          {/* Action Trigger */}
          <button
            type="submit"
            disabled={loading}
            className="btn-accent-glow w-full flex items-center justify-center gap-2 text-xs py-3"
          >
            {loading ? (
              <span className="w-4 h-4 rounded-full border-2 border-white/20 border-t-white animate-spin"></span>
            ) : (
              <span>Verify & Launch Console</span>
            )}
          </button>

        </form>

        <p className="text-center text-[10px] text-slate-400 mt-6">
          Having trouble? Enter the simulated OTP code from the banner or{' '}
          <button
            onClick={() => {
              sessionStorage.removeItem('devOtp');
              window.location.href = '/login';
            }}
            className="font-bold text-indigo-400 hover:underline"
          >
            Go Back
          </button>
        </p>

      </motion.div>
    </div>
  );
};

export default OtpVerification;
