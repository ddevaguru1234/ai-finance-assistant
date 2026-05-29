import User from '../models/User.js';
import jwt from 'jsonwebtoken';

// Helper to generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'super_secret_key_change_me_in_production', {
    expiresIn: process.env.JWT_EXPIRE || '7d',
  });
};

// @desc    Register a new user
// @route   POST /api/auth/signup
// @access  Public
export const signup = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      res.status(400);
      throw new Error('Please fill in all fields (name, email, password)');
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      res.status(400);
      throw new Error('A user with this email already exists');
    }

    // Generate simulated OTP
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString(); // 6-digit OTP
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes expiry

    const user = await User.create({
      name,
      email,
      password,
      otpCode,
      otpExpires,
      isOtpVerified: false,
    });

    if (user) {
      res.status(201).json({
        success: true,
        message: 'Registration successful! An OTP has been generated for verification.',
        token: generateToken(user._id),
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          isOtpVerified: user.isOtpVerified,
          darkTheme: user.darkTheme,
          currency: user.currency,
        },
        devOtpCode: otpCode, // Developer convenience to bypass SMTP during evaluation!
      });
    } else {
      res.status(400);
      throw new Error('Invalid user data provided');
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Login user & get token
// @route   POST /api/auth/login
// @access  Public
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400);
      throw new Error('Please provide email and password');
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.matchPassword(password))) {
      res.status(401);
      throw new Error('Invalid email or password');
    }

    // Generate new OTP for simulated MFA
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000);

    user.otpCode = otpCode;
    user.otpExpires = otpExpires;
    user.isOtpVerified = false; // Reset OTP verification on new login to demonstrate OTP screen
    await user.save();

    res.json({
      success: true,
      message: 'Login successful! MFA OTP generated.',
      token: generateToken(user._id),
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isOtpVerified: user.isOtpVerified,
        darkTheme: user.darkTheme,
        currency: user.currency,
      },
      devOtpCode: otpCode, // Developer convenience to bypass SMTP
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Verify OTP
// @route   POST /api/auth/verify-otp
// @access  Private (Requires JWT token received from Login/Signup)
export const verifyOtp = async (req, res, next) => {
  try {
    const { otp } = req.body;
    const userId = req.user._id;

    if (!otp) {
      res.status(400);
      throw new Error('Please provide the OTP code');
    }

    const user = await User.findById(userId);
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    if (!user.otpCode || user.otpCode !== otp) {
      res.status(400);
      throw new Error('Invalid or expired OTP code');
    }

    if (new Date() > user.otpExpires) {
      res.status(400);
      throw new Error('OTP code has expired. Please log in again.');
    }

    // Complete validation
    user.isOtpVerified = true;
    user.otpCode = null;
    user.otpExpires = null;
    await user.save();

    res.json({
      success: true,
      message: 'MFA/OTP successfully verified! Access granted.',
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isOtpVerified: true,
        darkTheme: user.darkTheme,
        currency: user.currency,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Request Password Reset (Simulated)
// @route   POST /api/auth/forgot-password
// @access  Public
export const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!email) {
      res.status(400);
      throw new Error('Please provide email address');
    }

    const user = await User.findOne({ email });
    if (!user) {
      res.status(404);
      throw new Error('User with this email not found');
    }

    // Generate simulated recovery OTP
    const recoveryOtp = Math.floor(100000 + Math.random() * 900000).toString();
    user.otpCode = recoveryOtp;
    user.otpExpires = new Date(Date.now() + 15 * 60 * 1000); // 15 mins
    await user.save();

    res.json({
      success: true,
      message: 'A simulated password recovery OTP has been generated.',
      devOtpCode: recoveryOtp, // Developer convenience
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Reset Password (Simulated)
// @route   POST /api/auth/reset-password
// @access  Public
export const resetPassword = async (req, res, next) => {
  try {
    const { email, otp, newPassword } = req.body;

    if (!email || !otp || !newPassword) {
      res.status(400);
      throw new Error('Please provide email, recovery OTP, and new password');
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    if (!user.otpCode || user.otpCode !== otp) {
      res.status(400);
      throw new Error('Invalid or expired recovery OTP');
    }

    if (new Date() > user.otpExpires) {
      res.status(400);
      throw new Error('Recovery OTP has expired');
    }

    // Hash is processed inside pre-save mongoose hook
    user.password = newPassword;
    user.otpCode = null;
    user.otpExpires = null;
    user.isOtpVerified = true; // Auto-verify on successful recovery
    await user.save();

    res.json({
      success: true,
      message: 'Password successfully reset! You can now log in.',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current user profile
// @route   GET /api/auth/profile
// @access  Private
export const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }
    res.json({
      success: true,
      user,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user profile & settings
// @route   PUT /api/auth/profile
// @access  Private
export const updateProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      user.name = req.body.name || user.name;
      if (req.body.password) {
        user.password = req.body.password; // Mongoose schema pre-save hook will encrypt
      }
      
      if (req.body.darkTheme !== undefined) {
        user.darkTheme = req.body.darkTheme;
      }
      
      if (req.body.currency !== undefined) {
        user.currency = req.body.currency;
      }

      if (req.body.notificationPreferences) {
        user.notificationPreferences = {
          ...user.notificationPreferences,
          ...req.body.notificationPreferences,
        };
      }

      const updatedUser = await user.save();

      res.json({
        success: true,
        message: 'Profile updated successfully!',
        user: {
          _id: updatedUser._id,
          name: updatedUser.name,
          email: updatedUser.email,
          role: updatedUser.role,
          darkTheme: updatedUser.darkTheme,
          currency: updatedUser.currency,
          notificationPreferences: updatedUser.notificationPreferences,
        },
      });
    } else {
      res.status(404);
      throw new Error('User not found');
    }
  } catch (error) {
    next(error);
  }
};
