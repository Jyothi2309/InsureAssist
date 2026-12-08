import User from '../models/User.js';
import { generateToken, clearTokenCookie } from '../utils/generateToken.js';

/**
 * @desc    Register a new user
 * @route   POST /api/auth/register
 * @access  Public
 */
export async function registerUser(req, res, next) {
  try {
    const {
      fullName,
      email,
      mobileNumber,
      password,
      confirmPassword,
      categoryInterest,
      hasExistingPolicy,
    } = req.body;

    // 1. Validation checks
    if (!fullName || !fullName.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Full name is required',
      });
    }

    if (!email || !email.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Email address is required',
      });
    }

    if (!mobileNumber || !mobileNumber.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Mobile number is required',
      });
    }

    if (!password) {
      return res.status(400).json({
        success: false,
        message: 'Password is required',
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long',
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'Passwords do not match',
      });
    }

    // Mobile number regex (10 digits starting with 6, 7, 8, or 9)
    const mobileRegex = /^[6-9]\d{9}$/;
    if (!mobileRegex.test(mobileNumber.trim())) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid 10-digit Indian mobile number',
      });
    }

    // 2. Check if user already exists
    const normalizedEmail = email.toLowerCase().trim();
    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email address already exists. Please sign in.',
      });
    }

    // 3. Create user in MongoDB Atlas
    const user = await User.create({
      fullName: fullName.trim(),
      email: normalizedEmail,
      mobileNumber: mobileNumber.trim(),
      password,
      categoryInterest: categoryInterest || 'both',
      hasExistingPolicy: hasExistingPolicy || 'no',
      existingPolicies: [],
    });

    // 4. Generate JWT & set HttpOnly cookie
    generateToken(res, user._id);

    // 5. Respond with sanitized user data (no password or hash)
    res.status(201).json({
      success: true,
      message: 'Account created successfully',
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        mobileNumber: user.mobileNumber,
        categoryInterest: user.categoryInterest,
        hasExistingPolicy: user.hasExistingPolicy,
        existingPolicies: user.existingPolicies || [],
        createdAt: user.createdAt,
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * @desc    Authenticate user & get token cookie
 * @route   POST /api/auth/login
 * @access  Public
 */
export async function loginUser(req, res, next) {
  try {
    const { email, password } = req.body;

    // 1. Validate inputs
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both email and password',
      });
    }

    // 2. Find user by normalized email and explicitly include password field
    const normalizedEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail }).select('+password');

    // 3. Check credentials with generic error message to prevent account enumeration
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    // 4. Generate JWT & set HttpOnly cookie
    generateToken(res, user._id);

    // 5. Respond with sanitized profile
    res.status(200).json({
      success: true,
      message: 'Signed in successfully',
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        mobileNumber: user.mobileNumber,
        categoryInterest: user.categoryInterest,
        hasExistingPolicy: user.hasExistingPolicy,
        existingPolicies: user.existingPolicies || [],
        createdAt: user.createdAt,
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * @desc    Get currently authenticated user's profile
 * @route   GET /api/auth/me
 * @access  Private (Protected)
 */
export async function getCurrentUser(req, res) {
  // req.user is attached by the protect middleware
  res.status(200).json({
    success: true,
    user: {
      id: req.user._id,
      fullName: req.user.fullName,
      email: req.user.email,
      mobileNumber: req.user.mobileNumber,
      categoryInterest: req.user.categoryInterest,
      hasExistingPolicy: req.user.hasExistingPolicy,
      existingPolicies: req.user.existingPolicies || [],
      createdAt: req.user.createdAt,
    },
  });
}

/**
 * @desc    Update authenticated user's profile information
 * @route   PUT /api/auth/profile
 * @access  Private (Protected)
 */
export async function updateUserProfile(req, res, next) {
  try {
    const { fullName, mobileNumber, categoryInterest, hasExistingPolicy } = req.body;

    if (fullName !== undefined) {
      if (!fullName.trim() || fullName.trim().length < 2) {
        return res.status(400).json({
          success: false,
          message: 'Full name must be at least 2 characters',
        });
      }
      req.user.fullName = fullName.trim();
    }

    if (mobileNumber !== undefined) {
      const mobileRegex = /^[6-9]\d{9}$/;
      if (!mobileRegex.test(mobileNumber.trim())) {
        return res.status(400).json({
          success: false,
          message: 'Please provide a valid 10-digit Indian mobile number',
        });
      }
      req.user.mobileNumber = mobileNumber.trim();
    }

    if (categoryInterest !== undefined) {
      if (!['both', 'health', 'agriculture'].includes(categoryInterest)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid insurance category preference',
        });
      }
      req.user.categoryInterest = categoryInterest;
    }

    if (hasExistingPolicy !== undefined) {
      if (!['yes', 'no'].includes(hasExistingPolicy)) {
        return res.status(400).json({
          success: false,
          message: 'hasExistingPolicy must be yes or no',
        });
      }
      req.user.hasExistingPolicy = hasExistingPolicy;
    }

    await req.user.save();

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        id: req.user._id,
        fullName: req.user.fullName,
        email: req.user.email,
        mobileNumber: req.user.mobileNumber,
        categoryInterest: req.user.categoryInterest,
        hasExistingPolicy: req.user.hasExistingPolicy,
        existingPolicies: req.user.existingPolicies || [],
        createdAt: req.user.createdAt,
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * @desc    Log out current user & clear authentication cookie
 * @route   POST /api/auth/logout
 * @access  Public
 */
export async function logoutUser(req, res) {
  clearTokenCookie(res);
  res.status(200).json({
    success: true,
    message: 'Signed out successfully',
  });
}
