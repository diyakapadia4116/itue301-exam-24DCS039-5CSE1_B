// Global request logger middleware
// Logs [METHOD] [PATH] [STATUS] [RESPONSE-TIME ms] after the response finishes
function request_logger(req, res, next) {
  const start_time = Date.now();

  res.on('finish', () => {
    const duration_ms = Date.now() - start_time;
    console.log(`[${req.method}] ${req.originalUrl} ${res.statusCode} ${duration_ms}ms`);
  });

  next();
}

module.exports = request_logger;
