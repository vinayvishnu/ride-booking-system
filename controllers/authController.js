const User = require('../models/User');
const { generateToken } = require('../utils/jwt');
const { errorResponse, successResponse } = require('../utils/helpers');

// @desc    Register a new user (Rider or Driver)
// @route   POST /api/auth/register
// @access  Public
const register = async (req, res) => {
  try {
    const { name, email, password, phone, role, vehicleInfo } = req.body;

    // Check if user already exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return errorResponse(res, 400, 'User already exists with this email');
    }

    // Create user object
    const userData = {
      name,
      email,
      password,
      phone,
      role: role || 'rider'
    };

    // If driver, add vehicle info
    if (role === 'driver' && vehicleInfo) {
      userData.vehicleInfo = vehicleInfo;
      userData.driverStatus = 'offline';
    }

    // Create user
    const user = await User.create(userData);

    if (user) {
      return successResponse(res, 201, 'User registered successfully', {
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        token: generateToken(user._id)
      });
    } else {
      return errorResponse(res, 400, 'Invalid user data');
    }
  } catch (error) {
    console.error(error);
    return errorResponse(res, 500, 'Server error during registration', error.message);
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return errorResponse(res, 400, 'Please provide email and password');
    }

    // Check for user
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      return errorResponse(res, 401, 'Invalid credentials');
    }

    // Check if user is active
    if (!user.isActive) {
      return errorResponse(res, 401, 'Your account has been deactivated');
    }

    // Check password
    const isMatch = await user.matchPassword(password);

    if (!isMatch) {
      return errorResponse(res, 401, 'Invalid credentials');
    }

    return successResponse(res, 200, 'Login successful', {
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      rating: user.rating,
      totalRides: user.totalRides,
      token: generateToken(user._id)
    });
  } catch (error) {
    console.error(error);
    return errorResponse(res, 500, 'Server error during login', error.message);
  }
};

// @desc    Get current user profile
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    
    return successResponse(res, 200, 'User profile retrieved', user);
  } catch (error) {
    console.error(error);
    return errorResponse(res, 500, 'Server error', error.message);
  }
};

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
const updateProfile = async (req, res) => {
  try {
    const { name, phone, vehicleInfo } = req.body;

    const user = await User.findById(req.user._id);

    if (!user) {
      return errorResponse(res, 404, 'User not found');
    }

    // Update fields
    user.name = name || user.name;
    user.phone = phone || user.phone;

    // Update vehicle info for drivers
    if (user.role === 'driver' && vehicleInfo) {
      user.vehicleInfo = { ...user.vehicleInfo, ...vehicleInfo };
    }

    const updatedUser = await user.save();

    return successResponse(res, 200, 'Profile updated successfully', updatedUser);
  } catch (error) {
    console.error(error);
    return errorResponse(res, 500, 'Server error', error.message);
  }
};

// @desc    Update driver status (available/offline)
// @route   PUT /api/auth/driver/status
// @access  Private (Driver only)
const updateDriverStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!['offline', 'available'].includes(status)) {
      return errorResponse(res, 400, 'Invalid status. Use "offline" or "available"');
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return errorResponse(res, 404, 'User not found');
    }

    user.driverStatus = status;
    await user.save();

    return successResponse(res, 200, 'Driver status updated', { driverStatus: user.driverStatus });
  } catch (error) {
    console.error(error);
    return errorResponse(res, 500, 'Server error', error.message);
  }
};

module.exports = {
  register,
  login,
  getMe,
  updateProfile,
  updateDriverStatus
};
