import jwt from 'jsonwebtoken';

/**
 * Generate signed JWT and attach as secure HttpOnly cookie to response.
 *
 * @param {import('express').Response} res - Express response object
 * @param {string|mongoose.Types.ObjectId} userId - User identifier
 * @returns {string} Signed JWT token
 */
export function generateToken(res, userId) {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET is not configured in the environment variables');
  }

  const expiresIn = process.env.JWT_EXPIRES_IN || '7d';

  const token = jwt.sign({ id: userId }, secret, {
    expiresIn,
  });

  const isProduction = process.env.NODE_ENV === 'production';

  res.cookie('token', token, {
    httpOnly: true, // Prevents client-side scripts from accessing the cookie (XSS protection)
    secure: isProduction, // Transmitted only over HTTPS in production
    sameSite: isProduction ? 'none' : 'lax', // CSRF defense, lax for standard local dev
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in milliseconds
  });

  return token;
}

/**
 * Clear the authentication token cookie on logout.
 *
 * @param {import('express').Response} res - Express response object
 */
export function clearTokenCookie(res) {
  const isProduction = process.env.NODE_ENV === 'production';

  res.cookie('token', '', {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax',
    expires: new Date(0), // Set expiration date in the past to immediately clear cookie
  });
}
