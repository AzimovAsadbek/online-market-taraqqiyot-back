import rateLimit from "express-rate-limit";
import { config } from "../config/config.js";

const rateLimitResponse = (message) => (req, res, next, options) => {
  res.status(options.statusCode).json({
    success: false,
    error: {
      code: "RATE_LIMITED",
      message,
      requestId: req.id,
    },
  });
};

export const apiLimiter = rateLimit({
  windowMs: config.rateLimit.apiWindowMs,
  max: config.rateLimit.apiMax,
  standardHeaders: true,
  legacyHeaders: false,
  handler: rateLimitResponse("Too many requests. Please try again later."),
});

export const authLimiter = rateLimit({
  windowMs: config.rateLimit.authWindowMs,
  max: config.rateLimit.authMax,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  handler: rateLimitResponse("Too many authentication attempts."),
});

export const refreshLimiter = rateLimit({
  windowMs: config.rateLimit.refreshWindowMs,
  max: config.rateLimit.refreshMax,
  standardHeaders: true,
  legacyHeaders: false,
  handler: rateLimitResponse("Too many refresh attempts."),
});
