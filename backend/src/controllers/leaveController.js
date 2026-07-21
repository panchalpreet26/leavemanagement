const Leave = require('../models/Leave');
const User = require('../models/User');
const { success, error } = require('../utils/response');
const { countDays, datesOverlap } = require('../utils/leaveHelper');

// POST /api/leaves  — employee applies for leave
const applyLeave = async (req, res, next) => {
  try {
    const { leaveType, startDate, endDate, reason } = req.body;
    const employeeId = req.user._id;

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (end < start) {
      return error(res, 'End date cannot be before start date.', 400);
    }

    const days = countDays(start, end);

    // fetch fresh balance
    const employee = await User.findById(employeeId);
    if (employee.leaveBalance < days) {
      return error(
        res,
        `Insufficient leave balance. You have ${employee.leaveBalance} day(s) remaining but requested ${days}.`,
        400
      );
    }

    // check for overlapping pending or approved requests
    const overlapping = await Leave.findOne({
      employee: employeeId,
      status: { $in: ['pending', 'approved'] },
      startDate: { $lte: end },
      endDate: { $gte: start },
    });

    if (overlapping) {
      return error(
        res,
        `You already have a ${overlapping.status} leave request that overlaps with these dates (${overlapping.startDate.toDateString()} – ${overlapping.endDate.toDateString()}).`,
        400
      );
    }

    const leave = await Leave.create({
      employee: employeeId,
      leaveType,
      startDate: start,
      endDate: end,
      numberOfDays: days,
      reason,
    });

    await leave.populate('employee', 'name email department');

    return success(res, { leave }, 'Leave application submitted successfully.', 201);
  } catch (err) {
    next(err);
  }
};

// GET /api/leaves  — list with filters + pagination
const getLeaves = async (req, res, next) => {
  try {
    const { status, employeeId, startDate, endDate, page = 1, limit = 10 } = req.query;

    const filter = {};

    // employees can only see their own requests
    if (req.user.role === 'employee') {
      filter.employee = req.user._id;
    } else if (employeeId) {
      filter.employee = employeeId;
    }

    if (status) filter.status = status;

    if (startDate || endDate) {
      filter.startDate = {};
      if (startDate) filter.startDate.$gte = new Date(startDate);
      if (endDate) filter.endDate = { $lte: new Date(endDate) };
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [leaves, total] = await Promise.all([
      Leave.find(filter)
        .populate('employee', 'name email department leaveBalance')
        .populate('reviewedBy', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Leave.countDocuments(filter),
    ]);

    return success(res, {
      leaves,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/leaves/:id
const getLeaveById = async (req, res, next) => {
  try {
    const leave = await Leave.findById(req.params.id)
      .populate('employee', 'name email department leaveBalance')
      .populate('reviewedBy', 'name email');

    if (!leave) return error(res, 'Leave request not found.', 404);

    // employees can only view their own
    if (req.user.role === 'employee' && leave.employee._id.toString() !== req.user._id.toString()) {
      return error(res, 'Not authorised to view this request.', 403);
    }

    return success(res, { leave });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/leaves/:id/review  — manager approves or rejects
const reviewLeave = async (req, res, next) => {
  try {
    const { status, reviewNote } = req.body;

    if (!['approved', 'rejected'].includes(status)) {
      return error(res, 'Status must be either "approved" or "rejected".', 400);
    }

    const leave = await Leave.findById(req.params.id);
    if (!leave) return error(res, 'Leave request not found.', 404);

    if (leave.status !== 'pending') {
      return error(res, `Cannot review a leave that is already ${leave.status}.`, 400);
    }

    if (status === 'approved') {
      const employee = await User.findById(leave.employee);

      if (employee.leaveBalance < leave.numberOfDays) {
        return error(
          res,
          `Employee only has ${employee.leaveBalance} day(s) left but this request requires ${leave.numberOfDays}.`,
          400
        );
      }

      // deduct balance only on approval
      await User.findByIdAndUpdate(leave.employee, {
        $inc: { leaveBalance: -leave.numberOfDays },
      });
    }

    leave.status = status;
    leave.reviewedBy = req.user._id;
    leave.reviewNote = reviewNote || '';
    leave.reviewedAt = new Date();
    await leave.save();

    await leave.populate('employee', 'name email department leaveBalance');
    await leave.populate('reviewedBy', 'name email');

    return success(res, { leave }, `Leave request ${status} successfully.`);
  } catch (err) {
    next(err);
  }
};

// PATCH /api/leaves/:id/cancel  — employee cancels own request
const cancelLeave = async (req, res, next) => {
  try {
    const leave = await Leave.findById(req.params.id);
    if (!leave) return error(res, 'Leave request not found.', 404);

    if (leave.employee.toString() !== req.user._id.toString()) {
      return error(res, 'You can only cancel your own leave requests.', 403);
    }

    if (!['pending', 'approved'].includes(leave.status)) {
      return error(res, `Cannot cancel a leave that is already ${leave.status}.`, 400);
    }

    // restore balance only if it was approved (balance was deducted)
    if (leave.status === 'approved') {
      await User.findByIdAndUpdate(leave.employee, {
        $inc: { leaveBalance: leave.numberOfDays },
      });
    }

    leave.status = 'cancelled';
    await leave.save();

    return success(res, { leave }, 'Leave request cancelled. Balance restored if applicable.');
  } catch (err) {
    next(err);
  }
};

module.exports = { applyLeave, getLeaves, getLeaveById, reviewLeave, cancelLeave };
