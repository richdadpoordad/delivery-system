import rateLimit from 'express-rate-limit';

/** Global limiter – 200 req / 15 min per IP */
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: process.env.NODE_ENV === 'production' ? 100 : 10000, // Very lenient in development
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests, please try again later.' },
  skip: (req) => {
    // Always skip rate limit in development
    return process.env.NODE_ENV !== 'production';
  },
});

/** Auth limiter for registration/login – 20 req / 15 min per IP */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: process.env.NODE_ENV === 'production' ? 10 : 1000, // Very lenient in development
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many auth attempts, please try again later.' },
  skip: (req) => {
    // Always skip rate limit in development
    if (process.env.NODE_ENV !== 'production') {
      return true;
    }
    // Log auth attempts in production
    console.log(`[Rate Limiter] Auth attempt from ${req.ip} - ${new Date().toISOString()}`);
    return false;
  },
});

/** OTP verification limiter – 10 attempts / 15 min per IP */
export const otpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: process.env.NODE_ENV === 'production' ? 5 : 1000, // Very lenient in development
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many OTP verification attempts. Please try again in 15 minutes.' },
  skip: (req) => {
    // Always skip rate limit in development
    return process.env.NODE_ENV !== 'production';
  },
});

/**
 * OTP request limiter for "send me a code" endpoints – per IP.
 * Per-address limits (60s cooldown, 5 codes/hour) are enforced in otp.service.
 */
export const otpRequestLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: process.env.NODE_ENV === 'production' ? 5 : 200, // generous locally so QA is possible
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many code requests from this network. Please try again in 15 minutes.',
  },
  skip: () => process.env.NODE_ENV === 'test',
});

/** Password reset limiter – 3 attempts / hour */
export const resetLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: process.env.NODE_ENV === 'production' ? 3 : 1000, // Very lenient in development
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many password reset attempts. Please try again in 1 hour.' },
  skip: (req) => {
    // Always skip rate limit in development
    return process.env.NODE_ENV !== 'production';
  },
});


/** AI chat limiter - per user/IP */
export const aiChatLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: process.env.NODE_ENV === 'production' ? 30 : 1000,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req: any) => req.user?.sub || req.ip,
  message: { success: false, message: 'Too many AI chat requests. Please try again later.' },
  skip: () => process.env.NODE_ENV !== 'production',
});

/** Public AI endpoints limiter - per IP */
export const aiPublicLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: process.env.NODE_ENV === 'production' ? 60 : 1000,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many AI requests. Please try again later.' },
  skip: () => process.env.NODE_ENV !== 'production',
});
