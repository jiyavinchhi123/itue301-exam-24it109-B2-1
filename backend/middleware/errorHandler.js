/**
 * Global error handler registered last in Express middleware pipeline.
 * Returns structured JSON without exposing stack traces or internal details.
 */
function errorHandler(err, req, res, _next) {
  let statusCode = err.statusCode || 500;
  let message = err.isOperational ? err.message : 'Internal server error';

  // Placeholder hooks for Task 4 database error mapping (CastError, ValidationError, 11000)
  if (err.code === 11000) {
    statusCode = 409;
    message = 'Duplicate resource already exists.';
  } else if (err.name === 'ValidationError') {
    statusCode = 400;
    message = 'Validation failed.';
  } else if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid resource identifier.';
  }

  return res.status(statusCode).json({
    success: false,
    message,
  });
}

module.exports = errorHandler;
