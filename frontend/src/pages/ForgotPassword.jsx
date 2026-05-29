import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { motion } from 'framer-motion';
import { HelpCircle, KeyRound, Info, ArrowLeft } from 'lucide-react';

const ForgotPassword = () => {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const { forgotPassword, resetPassword } = useAuth();
  const { showToast } = useNotifications();
  const navigate = useNavigate();

  const [step, setStep] = useState(1); // 1 = Request, 2 = Verify & Reset
  const [email, setEmail] = useState('');
  const [devOtp, setDevOtp] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);

  // Step 1: Request Reset
  const onRequestSubmit = async (data) => {
    setLoading(true);
    setErrorMsg(null);
    const res = await forgotPassword(data.email);
    if (res.success) {
      setEmail(data.email);
      setDevOtp(res.devOtp);
      setStep(2);
      showToast('Simulated Recovery OTP generated!', 'info');
    } else {
      setErrorMsg(res.message);
    }
    setLoading(false);
  };

  // Step 2: Verify & Reset
  const onResetSubmit = async (data) => {
    setLoading(true);
    setErrorMsg(null);
    const res = await resetPassword(email, data.otp, data.newPassword);
    if (res.success) {
      showToast('Password successfully reset!', 'success');
      navigate('/login');
    } else {
      setErrorMsg(res.message);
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
          <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-indigo-500 to-cyan-500 flex items-center justify-center text-white font-extrabold text-lg shadow-[0_0_15px_rgba(99,102,241,0.4)]">
            {step === 1 ? <HelpCircle size={24} /> : <KeyRound size={24} />}
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight mt-2">
            {step === 1 ? 'Recover Password' : 'Reset Credentials'}
          </h2>
          <p className="text-[11px] text-slate-400">
            {step === 1 
              ? 'Request a simulated password reset recovery code' 
              : 'Enter the recovery OTP and specify your new password'}
          </p>
        </div>

        {/* Developer OTP display helper */}
        {step === 2 && devOtp && (
          <div className="mb-6 p-3 rounded-xl bg-cyan-950/50 border border-cyan-500/30 text-cyan-200 text-xs flex flex-col gap-1 shadow-[0_0_15px_rgba(6,182,212,0.1)]">
            <div className="flex items-center gap-1.5 font-bold uppercase text-[9px] text-cyan-400">
              <Info size={12} />
              <span>Sandbox Recovery Helper</span>
            </div>
            <p className="text-[10px] leading-relaxed">
              We generated recovery code: <strong className="text-white text-xs">{devOtp}</strong>. 
              Copy it into the field below to reset instantly!
            </p>
          </div>
        )}

        {errorMsg && (
          <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs text-center">
            {errorMsg}
          </div>
        )}

        {/* --- STEP 1: REQUEST OTP FORM --- */}
        {step === 1 ? (
          <form onSubmit={handleSubmit(onRequestSubmit)} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Email Address</label>
              <input
                type="email"
                placeholder="e.g. john@example.com"
                {...register('email', { 
                  required: 'Email is required',
                  pattern: {
                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                    message: 'Invalid email address'
                  }
                })}
                className="px-4 py-2.5 rounded-xl border border-slate-800 bg-[#0b0f19]/70 text-slate-100 text-xs focus:border-indigo-500 focus:outline-none transition-all"
              />
              {errors.email && <span className="text-[10px] text-rose-400 font-medium">{errors.email.message}</span>}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary-glow w-full flex items-center justify-center gap-2 mt-2 text-xs py-3"
            >
              {loading ? (
                <span className="w-4 h-4 rounded-full border-2 border-white/20 border-t-white animate-spin"></span>
              ) : (
                <span>Request Recovery Code</span>
              )}
            </button>
          </form>
        ) : (
          /* --- STEP 2: VERIFY AND RESET FORM --- */
          <form onSubmit={handleSubmit(onResetSubmit)} className="flex flex-col gap-4">
            
            {/* OTP input field */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Recovery OTP</label>
              <input
                type="text"
                placeholder="Enter 6-digit code"
                {...register('otp', { required: 'OTP is required' })}
                className="px-4 py-2.5 rounded-xl border border-slate-800 bg-[#0b0f19]/70 text-slate-100 text-xs focus:border-indigo-500 focus:outline-none transition-all"
              />
              {errors.otp && <span className="text-[10px] text-rose-400 font-medium">{errors.otp.message}</span>}
            </div>

            {/* New Password field */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">New Password</label>
              <input
                type="password"
                placeholder="Enter 6+ characters"
                {...register('newPassword', { 
                  required: 'Password is required',
                  minLength: { value: 6, message: 'Password must be at least 6 characters' }
                })}
                className="px-4 py-2.5 rounded-xl border border-slate-800 bg-[#0b0f19]/70 text-slate-100 text-xs focus:border-indigo-500 focus:outline-none transition-all"
              />
              {errors.newPassword && <span className="text-[10px] text-rose-400 font-medium">{errors.newPassword.message}</span>}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-accent-glow w-full flex items-center justify-center gap-2 mt-2 text-xs py-3"
            >
              {loading ? (
                <span className="w-4 h-4 rounded-full border-2 border-white/20 border-t-white animate-spin"></span>
              ) : (
                <span>Update Password & Login</span>
              )}
            </button>

          </form>
        )}

        <div className="flex justify-center mt-6">
          <Link to="/login" className="flex items-center gap-1.5 text-[10px] font-bold text-slate-500 hover:text-indigo-400 transition-colors">
            <ArrowLeft size={12} />
            <span>Back to Sign In</span>
          </Link>
        </div>

      </motion.div>
    </div>
  );
};

export default ForgotPassword;
