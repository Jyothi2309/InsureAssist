import jwt from 'jsonwebtoken';
import User from '../models/User.js';

/**
 * Middleware to protect routes: verifies JWT from HttpOnly cookie or Bearer header
 * and attaches authenticated user profile to req.user.
 */
export async function protect(req, res, next) {
  let token;

  // 1. Check HttpOnly cookie
  if (req.cookies && req.cookies.token) {
    token = req.cookies.token;
  }
  // 2. Fallback to Bearer token in Authorization header (useful for API testing/mobile)
  else if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer ')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized: No authentication token provided',
    });
  }

  try {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new Error('JWT_SECRET is not configured in server environment');
    }

    // Verify token signature and expiration
    const decoded = jwt.verify(token, secret);

    // Retrieve user from database (excluding password hash)
    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized: User account no longer exists',
      });
    }

    // Attach user to request object
    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized: Token is invalid or expired',
    });
  }
}
