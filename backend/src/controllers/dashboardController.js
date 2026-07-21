const User = require('../models/User');
const Leave = require('../models/Leave');
const { success } = require('../utils/response');

// GET /api/dashboard
const getDashboard = async (req, res, next) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayEnd = new Date(today);
    todayEnd.setHours(23, 59, 59, 999);

    const firstOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const lastOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0, 23, 59, 59);

    const [
      totalEmployees,
      pendingRequests,
      approvedThisMonth,
      onLeaveToday,
    ] = await Promise.all([
      User.countDocuments({ role: 'employee' }),
      Leave.countDocuments({ status: 'pending' }),
      Leave.countDocuments({
        status: 'approved',
        startDate: { $gte: firstOfMonth, $lte: lastOfMonth },
      }),
      Leave.countDocuments({
        status: 'approved',
        startDate: { $lte: todayEnd },
        endDate: { $gte: today },
      }),
    ]);

    // summary of all statuses for the chart widget
    const statusBreakdown = await Leave.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    const breakdown = { pending: 0, approved: 0, rejected: 0, cancelled: 0 };
    statusBreakdown.forEach((s) => {
      breakdown[s._id] = s.count;
    });

    return success(res, {
      totalEmployees,
      pendingRequests,
      approvedThisMonth,
      onLeaveToday,
      statusBreakdown: breakdown,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getDashboard };
