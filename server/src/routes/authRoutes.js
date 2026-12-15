import { Router } from "express";
import { body } from "express-validator";
import rateLimit from "express-rate-limit";
import { forgotPassword, login, logout, refresh, reset } from "../controllers/authController.js";
import { validate } from "../middlewares/validate.js";

const router = Router();

// SEC-06: Dedicated rate limiter for login endpoint to prevent brute-force attacks
// Allows 10 login attempts per 15 minutes per IP address
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // Limit each IP to 10 requests per windowMs
  message: "Too many login attempts from this IP, please try again after 15 minutes",
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  skipSuccessfulRequests: false, // Count successful requests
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
router.post("/forgot-password", [body("email").isEmail().normalizeEmail()], validate, forgotPassword);
router.post(
  "/reset-password",
  [body("token").isString().isLength({ min: 20 }), body("password").isStrongPassword({ minLength: 8, minSymbols: 1 })],
  validate,
  reset
);

export default router;
