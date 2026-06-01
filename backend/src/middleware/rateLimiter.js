const rateLimit = require('express-rate-limit');

const rateLimiter = rateLimit({
  windowMs:       15 * 60 * 1000, // 15-minute window
  max:            100,             // max requests per window per IP
  standardHeaders: true,
  legacyHeaders:  false,
  message: {
    success: false,
    message: 'Too many requests from this IP. Please try again after 15 minutes.',
  },
});

module.exports = rateLimiter;
