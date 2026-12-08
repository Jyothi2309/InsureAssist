/**
 * Middleware to handle requests for unknown routes (404 Not Found)
 */
export function notFoundHandler(req, res, next) {
  const error = new Error(`Resource not found - ${req.originalUrl}`);
  res.status(404);
  next(error);
}

/**
 * Centralized error-handling middleware
 */
export function errorHandler(err, req, res, next) {
  // If statusCode is still 200, default to 500 Internal Server Error
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;

  res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal Server Error',
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
  });
}
