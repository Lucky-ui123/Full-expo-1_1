const AppError = require('../utils/AppError');
const { ZodError } = require('zod');

const validate = (schema) => (req, res, next) => {
  try {
    const parsedData = schema.parse({
      body: req.body,
      query: req.query,
      params: req.params,
    });
    // Assign validated/sanitized values back to request
    req.body = parsedData.body || req.body;
    req.query = parsedData.query || req.query;
    req.params = parsedData.params || req.params;
    next();
  } catch (err) {
    if (err instanceof ZodError || err.name === 'ZodError') {
      const issues = err.errors || err.issues || [];
      const messages = issues.map((e) => `${e.path.join('.').replace('body.', '')}: ${e.message}`);
      return next(new AppError(`Validation Error: ${messages.join(', ')}`, 400));
    }
    next(err);
  }
};

module.exports = { validate };
