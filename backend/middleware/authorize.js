/**
 * Role-based authorization middleware. Must be used after authGuard.
 */
function authorize(...roles) {
  return function roleMiddleware(req, res, next) {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You do not have permission to perform this action.',
      });
    }
    return next();
  };
}

module.exports = authorize;
