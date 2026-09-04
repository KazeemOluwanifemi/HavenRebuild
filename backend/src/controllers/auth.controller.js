import {
  signUpSchema,
  loginSchema,
  verifyEmailSchema,
  resendVerificationSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from "../schema/auth.schema.js";
import {
  signupService,
  loginService,
  verifyEmailService,
  resendVerificationService,
  forgotPasswordService,
  resetPasswordService,
} from "../services/auth.service.js";
import { AppError } from "../utils/AppError.js";

const COOKIE_NAME = "token";

const getCookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict",
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
});

// signup
export const signupController = async (req, res, next) => {
  try {
    const validateData = signUpSchema.safeParse(req.body);
    if (!validateData.success) {
      throw new AppError(
        "invalid input data",
        422,
        validateData.error.flatten(),
      );
    }
    const newUser = await signupService(validateData.data);
    res.status(201).json({
      success: true,
      message: "user created successfully. Verification email sent.",
      data: newUser,
    });
  } catch (error) {
    next(error);
  }
};

// login
export const loginController = async (req, res, next) => {
  try {
    const validateData = loginSchema.safeParse(req.body);
    if (!validateData.success) {
      throw new AppError(
        "invalid input data",
        422,
        validateData.error.flatten(),
      );
    }

    const { user, token } = await loginService(validateData.data, res);

    res.status(200).json({
      success: true,
      message: "logged in successfully",
      data: {
        user,
        token,
      },
    });
  } catch (error) {
    next(error);
  }
};

// verifyEmail
export const verifyEmailController = async (req, res, next) => {
  try {
    const validateData = verifyEmailSchema.safeParse(req.body);
    if (!validateData.success) {
      throw new AppError(
        "invalid input data",
        422,
        validateData.error.flatten(),
      );
    }

    const updatedUser = await verifyEmailService(validateData.data);

    res.status(200).json({
      success: true,
      message: "email verified successfully",
      data: updatedUser,
    });
  } catch (error) {
    next(error);
  }
};

// resendVerification
export const resendVerificationController = async (req, res, next) => {
  try {
    const validateData = resendVerificationSchema.safeParse(req.body);
    if (!validateData.success) {
      throw new AppError(
        "invalid input data",
        422,
        validateData.error.flatten(),
      );
    }

    const result = await resendVerificationService(validateData.data);

    res.status(200).json({
      success: true,
      message: result.message,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// forgotPassword
export const forgotPasswordController = async (req, res, next) => {
  try {
    const validateData = forgotPasswordSchema.safeParse(req.body);
    if (!validateData.success) {
      throw new AppError(
        "invalid input data",
        422,
        validateData.error.flatten(),
      );
    }

    const result = await forgotPasswordService(validateData.data);

    res.status(200).json({
      success: true,
      message: "password reset token generated successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// resetPassword
export const resetPasswordController = async (req, res, next) => {
  try {
    const validateData = resetPasswordSchema.safeParse(req.body);
    if (!validateData.success) {
      throw new AppError(
        "invalid input data",
        422,
        validateData.error.flatten(),
      );
    }

    const result = await resetPasswordService(validateData.data);

    res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    next(error);
  }
};

// logout
export const logoutController = async (req, res, next) => {
  try {
    res.clearCookie(COOKIE_NAME, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
    });

    res.status(200).json({
      success: true,
      message: "logged out successfully",
    });
  } catch (error) {
    next(error);
  }
};