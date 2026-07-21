const express = require('express');
const { body } = require('express-validator');
const {
  applyLeave,
  getLeaves,
  getLeaveById,
  reviewLeave,
  cancelLeave,
} = require('../controllers/leaveController');
const { protect, restrictTo } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

// all leave routes require authentication
router.use(protect);

router.get('/', getLeaves);
router.get('/:id', getLeaveById);

router.post(
  '/',
  restrictTo('employee'),
  [
    body('leaveType')
      .isIn(['sick', 'casual', 'earned', 'other'])
      .withMessage('Leave type must be sick, casual, earned, or other'),
    body('startDate').isISO8601().withMessage('Start date must be a valid date'),
    body('endDate').isISO8601().withMessage('End date must be a valid date'),
    body('reason').trim().notEmpty().withMessage('Reason is required').isLength({ max: 500 }),
  ],
  validate,
  applyLeave
);

router.patch(
  '/:id/review',
  restrictTo('manager'),
  [
    body('status')
      .isIn(['approved', 'rejected'])
      .withMessage('Status must be approved or rejected'),
    body('reviewNote').optional().isLength({ max: 300 }),
  ],
  validate,
  reviewLeave
);

router.patch('/:id/cancel', restrictTo('employee'), cancelLeave);

module.exports = router;
