// Role-based access control middleware
// Usage: authorize('doctor') or authorize('patient', 'admin')
function authorize(...allowed_roles) {
  return (req, res, next) => {
    if (!req.user || !allowed_roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden. You do not have permission to perform this action.'
      });
    }
    next();
  };
}

module.exports = authorize;
