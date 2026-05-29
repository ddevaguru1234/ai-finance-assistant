import React, { createContext, useContext, useState, useEffect } from 'react';
import API from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [loading, setLoading] = useState(true);

  // Validate session on startup
  useEffect(() => {
    const initializeAuth = async () => {
      const storedToken = localStorage.getItem('token');
      if (storedToken) {
        try {
          const res = await API.get('/auth/profile');
          if (res.data.success) {
            setUser(res.data.user);
          } else {
            handleLogout();
          }
        } catch (err) {
          console.error('Session validation failed:', err.message);
          handleLogout();
        }
      }
      setLoading(false);
    };

    initializeAuth();
  }, [token]);

  // Signup Trigger
  const handleSignup = async (name, email, password) => {
    try {
      const res = await API.post('/auth/signup', { name, email, password });
      if (res.data.success) {
        localStorage.setItem('token', res.data.token);
        setUser(res.data.user);
        setToken(res.data.token);
        return { success: true, devOtp: res.data.devOtpCode, message: res.data.message };
      }
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || 'Registration failed. Please try again.',
      };
    }
  };

  // Login Trigger
  const handleLogin = async (email, password) => {
    try {
      const res = await API.post('/auth/login', { email, password });
      if (res.data.success) {
        localStorage.setItem('token', res.data.token);
        setUser(res.data.user);
        setToken(res.data.token);
        return { success: true, devOtp: res.data.devOtpCode, message: res.data.message };
      }
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || 'Login failed. Invalid credentials.',
      };
    }
  };

  // OTP Validation Trigger
  const handleVerifyOtp = async (otpCode) => {
    try {
      const res = await API.post('/auth/verify-otp', { otp: otpCode });
      if (res.data.success) {
        setUser(res.data.user);
        return { success: true, message: res.data.message };
      }
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || 'Invalid OTP code.',
      };
    }
  };

  // Forgot password request (Simulated)
  const handleForgotPassword = async (email) => {
    try {
      const res = await API.post('/auth/forgot-password', { email });
      if (res.data.success) {
        return { success: true, devOtp: res.data.devOtpCode, message: res.data.message };
      }
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || 'Reset request failed.',
      };
    }
  };

  // Reset password submission
  const handleResetPassword = async (email, otp, newPassword) => {
    try {
      const res = await API.post('/auth/reset-password', { email, otp, newPassword });
      return { success: res.data.success, message: res.data.message };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || 'Reset password failed.',
      };
    }
  };

  // Logout Trigger
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setToken(null);
  };

  // Update Settings in Profile
  const updateUserSettings = async (updatedFields) => {
    try {
      const res = await API.put('/auth/profile', updatedFields);
      if (res.data.success) {
        setUser(res.data.user);
        return { success: true, message: res.data.message };
      }
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || 'Failed to update preferences.',
      };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        signup: handleSignup,
        login: handleLogin,
        verifyOtp: handleVerifyOtp,
        logout: handleLogout,
        forgotPassword: handleForgotPassword,
        resetPassword: handleResetPassword,
        updateUserSettings,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
