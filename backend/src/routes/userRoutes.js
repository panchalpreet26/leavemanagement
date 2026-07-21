const express = require('express');
const { getEmployees, getEmployeeById } = require('../controllers/userController');
const { protect, restrictTo } = require('../middleware/auth');

const router = express.Router();

router.use(protect);
router.use(restrictTo('manager'));

router.get('/', getEmployees);
router.get('/:id', getEmployeeById);

module.exports = router;
