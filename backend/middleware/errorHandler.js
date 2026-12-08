// 404 handler for unknown routes
function not_found_handler(req, res, next) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`
  });
}

// Global error handler registered last in Express
// Maps Mongoose ValidationError, duplicate key (11000), and CastError to clean JSON
function global_error_handler(err, req, res, next) {
  // Handle Mongoose schema validation errors
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((item) => item.message);
    return res.status(400).json({
      success: false,
      message: messages.join(', '),
      errors: messages
    });
  }

  // Handle MongoDB duplicate key errors (e.g., email or appointmentNo already exists)
  if (err.code === 11000) {
    const duplicate_field = Object.keys(err.keyValue || {})[0] || 'field';
    return res.status(409).json({
      success: false,
      message: `Duplicate value for ${duplicate_field}. This record already exists.`
    });
  }

  // Handle invalid MongoDB ObjectId format
  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: `Invalid ${err.path}: ${err.value}`
    });
  }

  const status_code = err.statusCode || 500;
  return res.status(status_code).json({
    success: false,
    message: err.message || 'Internal server error'
  });
}

module.exports = {
  not_found_handler,
  global_error_handler
};
