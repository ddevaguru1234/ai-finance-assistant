import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { Sparkles, Eye, EyeOff, ShieldAlert } from 'lucide-react';

const Signup = () => {
  const { register, handleSubmit, watch, formState: { errors } } = useForm();
  const { signup } = useAuth();
  const [errorMsg, setErrorMsg] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const passwordVal = watch('password', '');

  const onSubmit = async (data) => {
    setLoading(true);
    setErrorMsg(null);
    
    const result = await signup(data.name, data.email, data.password);
    
    if (result.success) {
      // Save simulated OTP code in session storage for the OtpVerification screen to fetch and display!
      if (result.devOtp) {
        sessionStorage.setItem('devOtp', result.devOtp);
      }
      navigate('/verify-otp');
    } else {
      setErrorMsg(result.message);
    }
    setLoading(false);
  };

  // Quick password strength metric
  const getPasswordStrength = () => {
    if (!passwordVal) return { text: 'None', color: 'bg-slate-700', width: 'w-0' };
    if (passwordVal.length < 6) return { text: 'Too Short', color: 'bg-rose-500', width: 'w-1/4' };
    
    let strength = 1;
    if (/[A-Z]/.test(passwordVal)) strength++;
    if (/[0-9]/.test(passwordVal)) strength++;
    if (/[^A-Za-z0-9]/.test(passwordVal)) strength++;

    if (strength === 1) return { text: 'Weak', color: 'bg-rose-400', width: 'w-2/5' };
    if (strength === 2) return { text: 'Moderate', color: 'bg-amber-400', width: 'w-3/5' };
    if (strength === 3) return { text: 'Strong', color: 'bg-indigo-400', width: 'w-4/5' };
    return { text: 'Bulletproof', color: 'bg-emerald-400', width: 'w-full' };
  };

  const strength = getPasswordStrength();

  return (
    <div className="min-h-screen bg-[#070b13] flex items-center justify-center p-6 relative">
      
      {/* Decorative Blur Backgrounds */}
      <div className="absolute top-[20%] left-[20%] w-[35vw] h-[35vw] rounded-full bg-indigo-500/5 blur-[100px] pointer-events-none"></div>
      <div className="absolute bottom-[20%] right-[20%] w-[35vw] h-[35vw] rounded-full bg-cyan-500/5 blur-[100px] pointer-events-none"></div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-md p-6 sm:p-8 rounded-3xl border border-slate-800/80 bg-brand-cardDark/40 backdrop-blur-xl shadow-2xl relative z-10 text-left"
      >
        <div className="flex flex-col items-center gap-2 mb-6 text-center">
          <Link to="/" className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-cyan-400 flex items-center justify-center text-white font-extrabold text-lg shadow-[0_0_15px_rgba(99,102,241,0.5)] active:scale-95 transition-transform">
            ⚡
          </Link>
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">Create your Sandbox</h2>
          <p className="text-[11px] text-slate-400">Initialize your isolated AI Personal Finance Account</p>
        </div>

        {errorMsg && (
          <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs flex items-center gap-2">
            <ShieldAlert size={16} className="shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          
          {/* Name Field */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Full Name</label>
            <input
              type="text"
              placeholder="e.g. John Doe"
              {...register('name', { required: 'Name is required' })}
              className="px-4 py-2.5 rounded-xl border border-slate-800 bg-[#0b0f19]/70 text-slate-100 text-xs focus:border-indigo-500 focus:outline-none transition-all"
            />
            {errors.name && <span className="text-[10px] text-rose-400 font-medium">{errors.name.message}</span>}
          </div>

          {/* Email Field */}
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

          {/* Password Field */}
          <div className="flex flex-col gap-1.5 relative">
            <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Password</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Must be 6+ characters"
                {...register('password', { 
                  required: 'Password is required',
                  minLength: { value: 6, message: 'Password must be at least 6 characters' }
                })}
                className="w-full px-4 py-2.5 pr-10 rounded-xl border border-slate-800 bg-[#0b0f19]/70 text-slate-100 text-xs focus:border-indigo-500 focus:outline-none transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {errors.password && <span className="text-[10px] text-rose-400 font-medium">{errors.password.message}</span>}
            
            {/* Visual Password Strength Indicator */}
            {passwordVal && (
              <div className="mt-1">
                <div className="flex justify-between text-[8px] font-bold uppercase text-slate-500 mb-1">
                  <span>Strength</span>
                  <span className="text-indigo-400">{strength.text}</span>
                </div>
                <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden">
                  <div className={`h-full ${strength.color} ${strength.width} transition-all duration-300`}></div>
                </div>
              </div>
            )}
          </div>

          {/* Submit button */}
          <button
            type="submit"
            disabled={loading}
            className="btn-primary-glow w-full flex items-center justify-center gap-2 mt-2 text-xs py-3"
          >
            {loading ? (
              <span className="w-4 h-4 rounded-full border-2 border-white/20 border-t-white animate-spin"></span>
            ) : (
              <>
                <Sparkles size={14} />
                <span>Initialize Sandbox</span>
              </>
            )}
          </button>
        </form>

        <p className="text-center text-[10px] text-slate-400 mt-6">
          Already have an account?{' '}
          <Link to="/login" className="font-bold text-indigo-400 hover:text-indigo-300">
            Sign In
          </Link>
        </p>
      </motion.div>
    </div>
  );
};

export default Signup;
