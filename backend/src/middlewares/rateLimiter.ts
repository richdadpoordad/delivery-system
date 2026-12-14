import rateLimit from 'express-rate-limit';

/** Global limiter – 200 req / 15 min per IP */
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: process.env.NODE_ENV === 'production' ? 100 : 200, // More lenient in development
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests, please try again later.' },
  skip: (req) => {
    // Skip rate limit in development for localhost
    return process.env.NODE_ENV !== 'production' && req.ip === '::1';
  },
});

/** Auth limiter for registration/login – 20 req / 15 min per IP */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: process.env.NODE_ENV === 'production' ? 10 : 20, // More lenient in development
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many auth attempts, please try again later.' },
  skip: (req) => {
    // Skip rate limit in development for localhost
    if (process.env.NODE_ENV !== 'production' && req.ip === '::1') {
      return true;
    }
    // Log auth attempts
    console.log(`[Rate Limiter] Auth attempt from ${req.ip} - ${new Date().toISOString()}`);
    return false;
  },
});

/** OTP verification limiter – 10 attempts / 15 min per IP */
export const otpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: process.env.NODE_ENV === 'production' ? 5 : 10, // More lenient in development
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many OTP verification attempts. Please try again in 15 minutes.' },
  skip: (req) => {
    // Skip rate limit in development for localhost
    return process.env.NODE_ENV !== 'production' && req.ip === '::1';
  },
});

/** Password reset limiter – 3 attempts / hour */
export const resetLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 3,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many password reset attempts. Please try again in 1 hour.' },
});
