import rateLimit from 'express-rate-limit';

/** Global limiter – 100 req / 15 min per IP */
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests, please try again later.' },
});

/** STRICT limiter for auth endpoints – 5 req / 15 min per IP (security fix) */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5, // Reduced from 10 to prevent OTP brute-force
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many auth attempts, please try again later.' },
  skip: (req) => {
    // Log auth attempts
    console.log(`[Rate Limiter] Auth attempt from ${req.ip} - ${new Date().toISOString()}`);
    return false;
  },
});

/** OTP verification limiter – 3 attempts / 15 min per IP */
export const otpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 3, // Stricter for OTP verification
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many OTP verification attempts. Please try again in 15 minutes.' },
});

/** Password reset limiter – 3 attempts / hour */
export const resetLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 3,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many password reset attempts. Please try again in 1 hour.' },
});
