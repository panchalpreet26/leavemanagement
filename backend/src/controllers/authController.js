const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { success, error } = require('../utils/response');

const signToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

// POST /api/auth/register
const register = async (req, res, next) => {
  try {
    const { name, email, password, role, department } = req.body;

    const existing = await User.findOne({ email });
    if (existing) {
      return error(res, 'Email already in use.', 400);
    }

    const user = await User.create({ name, email, password, role, department });
    const token = signToken(user._id);

    return success(res, { token, user }, 'Registration successful', 201);
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/login
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // explicitly select password back since we excluded it in schema
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return error(res, 'Invalid email or password.', 401);
    }

    const token = signToken(user._id);
    // don't send password in response
    user.password = undefined;

    return success(res, { token, user }, 'Login successful');
  } catch (err) {
    next(err);
  }
};

// GET /api/auth/me
const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    return success(res, { user }, 'User fetched');
  } catch (err) {
    next(err);
  }
};

module.exports = { register, login, getMe };
