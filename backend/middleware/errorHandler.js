/**
 * Global error handler registered last in Express middleware pipeline.
 * Maps Mongoose ValidationError, duplicate key (11000), and CastError
 * without exposing stack traces or raw internal database errors.
 */
function errorHandler(err, req, res, _next) {
  // A. Mongoose ValidationError -> 400 with list of individual validation messages
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors || {}).map((e) => e.message);
    return res.status(400).json({
      success: false,
      message: 'Validation failed.',
      errors,
    });
  }

  // B. MongoDB Duplicate Key Error -> 409
  if (err.code === 11000) {
    const duplicateField = err.keyPattern ? Object.keys(err.keyPattern)[0] : '';
    const message =
      duplicateField === 'email'
        ? 'Email already registered.'
        : 'Duplicate resource already exists.';
    return res.status(409).json({
      success: false,
      message,
    });
  }

  // C. Mongoose CastError -> 400
  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: `Invalid ${err.path || 'resource'} ID.`,
    });
  }

  // Operational AppError or unknown internal error -> 500
  const statusCode = err.isOperational && err.statusCode ? err.statusCode : 500;
  const message = err.isOperational ? err.message : 'Internal server error';

  return res.status(statusCode).json({
    success: false,
    message,
  });
}

module.exports = errorHandler;
