import express from "express";
import {
  signupController,
  loginController,
  verifyEmailController,
  resendVerificationController,
  forgotPasswordController,
  resetPasswordController,
  logoutController,
} from "../controllers/auth.controller.js";
import {
  authSignupLimiter,
  authLoginLimiter,
  authVerifyEmailLimiter,
  authForgotPasswordLimiter,
  authResetPasswordLimiter,
} from "../middleware/rate-limit.middleware.js";

export const authRoutes = express.Router();

authRoutes.post("/signup", authSignupLimiter, signupController);
authRoutes.post("/login", authLoginLimiter, loginController);
authRoutes.post("/verify-email", authVerifyEmailLimiter, verifyEmailController);
authRoutes.post(
  "/resend-verification",
  authVerifyEmailLimiter,
  resendVerificationController,
);
authRoutes.post(
  "/forgot-password",
  authForgotPasswordLimiter,
  forgotPasswordController,
);
authRoutes.post(
  "/reset-password",
  authResetPasswordLimiter,
  resetPasswordController,
);
authRoutes.post("/logout", logoutController);
