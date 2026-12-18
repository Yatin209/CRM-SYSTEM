import { Router } from "express";
import { body } from "express-validator";
import rateLimit from "express-rate-limit";
import { forgotPassword, login, logout, refresh, reset } from "../controllers/authController.js";
import { validate } from "../middlewares/validate.js";

const router = Router();

// SEC-06: Dedicated rate limiter for login endpoint to prevent brute-force attacks
// PHASE 6 ENHANCEMENT: Reduced to 5 attempts per 15 minutes for stronger security
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Limit each IP to 5 login attempts per windowMs
  message: "Too many login attempts from this IP, please try again after 15 minutes",
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  skipSuccessfulRequests: true, // Don't count successful logins (only failed attempts)
});

// PHASE 6 FIX (SEC-002): Rate limiter for password reset to prevent abuse
const passwordResetLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 3, // Limit each IP to 3 password reset requests per hour
  message: "Too many password reset requests from this IP, please try again after an hour",
  standardHeaders: true,
  legacyHeaders: false,
});

router.post(
  "/login",
  loginLimiter,
  [body("email").isEmail().normalizeEmail(), body("password").isLength({ min: 6 })],
  validate,
  login
);
router.post("/refresh", refresh);
router.post("/logout", logout);
router.post(
  "/forgot-password",
  passwordResetLimiter,
  [body("email").isEmail().normalizeEmail()],
  validate,
  forgotPassword
);
router.post(
  "/reset-password",
  [body("token").isString().isLength({ min: 20 }), body("password").isStrongPassword({ minLength: 8, minSymbols: 1 })],
  validate,
  reset
);

export default router;
