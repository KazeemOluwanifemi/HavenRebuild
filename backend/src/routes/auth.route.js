import express from "express";
import {
  signupController,
  loginController,
  verifyEmailController,
  resendVerificationEmailController,
  forgotPasswordController,
  resetPasswordController,
  logoutController,
} from "../controllers/auth.controller.js";

export const authRoutes = express.Router();

authRoutes.post("/signup", signupController);
authRoutes.post("/login", loginController);
authRoutes.post("/verify-email", verifyEmailController);
authRoutes.post("/resend-verification-email", resendVerificationEmailController);
authRoutes.post("/forgot-password", forgotPasswordController);
authRoutes.post("/reset-password", resetPasswordController);
authRoutes.post("/logout", logoutController);

console.log("auth routes reached")
