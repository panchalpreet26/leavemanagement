const User = require('../models/User');
const { success, error } = require('../utils/response');

// GET /api/users  — manager can list all employees
const getEmployees = async (req, res, next) => {
  try {
    const employees = await User.find({ role: 'employee' }).select('-password').sort({ name: 1 });
    return success(res, { employees });
  } catch (err) {
    next(err);
  }
};

// GET /api/users/:id
const getEmployeeById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return error(res, 'User not found.', 404);
    return success(res, { user });
  } catch (err) {
    next(err);
  }
};

module.exports = { getEmployees, getEmployeeById };
