const { validationResult } = require('express-validator');
const { error } = require('../utils/response');

// runs after express-validator chains and short-circuits if there are errors
const validate = (req, res, next) => {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    const errors = result.array().map((e) => ({ field: e.path, message: e.msg }));
    return error(res, 'Validation failed', 422, errors);
  }
  next();
};

module.exports = validate;
