import { z } from "zod";
const AccountType = ["PATIENT", "ORGANIZATION", "MEMBER"];

const specialCharRegex = /[!@#$%^&*()_\-+=\[\]{};:'"\\|,.<>/?`~]/;

export const passwordValidation = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .refine((value) => /[a-z]/.test(value), {
    message: "Password must contain at least one lowercase letter",
  })
  .refine((value) => /[A-Z]/.test(value), {
    message: "Password must contain at least one uppercase letter",
  })
  .refine((value) => /[0-9]/.test(value), {
    message: "Password must contain at least one number",
  })
  .refine((value) => specialCharRegex.test(value), {
    message: "Password must contain at least one special character",
  });

export const signUpSchema = z.object({
  firstName: z.string().trim().min(3, "first name required"),
  lastName: z.string().trim().min(3, "last name required"),
  email: z.string().email("Invalid email address"),
  accountType: z.enum(AccountType),
  password: passwordValidation,
  invitationToken: z.string().trim().min(1).optional(),
});

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export const verifyEmailSchema = z.object({
  token: z.string().min(1, "Verification token is required"),
  email: z.string().email("Invalid email address").optional(),
});

export const resendVerificationEmailSchema = z.object({
  email: z.string().trim().email("Invalid email address"),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email("Invalid email address"),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1, "Reset token is required"),
  password: passwordValidation,
});
