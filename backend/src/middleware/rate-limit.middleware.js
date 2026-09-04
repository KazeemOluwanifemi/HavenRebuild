import { rateLimit } from "express-rate-limit";

/**
 * Standard factory helper for generating JSON rate limiter middlewares
 */
const createLimiter = ({ windowMs, max, message }) => {
  return rateLimit({
    windowMs,
    max,
    standardHeaders: true, // draft-6 / draft-7 RateLimit-* headers
    legacyHeaders: false, // disable X-RateLimit-*
    statusCode: 429,
    message: {
      success: false,
      message: message || "Too many requests. Please try again later.",
      retryAfter: Math.ceil(windowMs / 1000),
    },
  });
};

/* ==========================================================================
   1. AUTHENTICATION LIMITERS (Strict for security & brute-force defense)
   ========================================================================== */

// Login: 10 attempts per 15 mins per IP
export const authLoginLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: "Too many login attempts. Please try again in 15 minutes.",
});

// Signup: 15 registrations per hour per IP
export const authSignupLimiter = createLimiter({
  windowMs: 60 * 60 * 1000,
  max: 15,
  message: "Account registration limit reached. Please try again in an hour.",
});

// Forgot Password: 5 requests per 15 mins per IP
export const authForgotPasswordLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: "Too many password reset requests. Please wait 15 minutes before requesting again.",
});

// Reset Password confirmation: 10 attempts per 15 mins per IP
export const authResetPasswordLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: "Too many password reset attempts. Please try again in 15 minutes.",
});

// Email Verification & Resend: 10 attempts per 15 mins per IP
export const authVerifyEmailLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: "Too many verification attempts. Please try again in 15 minutes.",
});

/* ==========================================================================
   2. CLINICAL & HEALTHCARE WORKFLOWS
   ========================================================================== */

// HMO Eligibility Verification: 100 checks per 15 mins per IP
export const eligibilityCheckLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: "Eligibility verification limit reached. Please slow down your requests.",
});

// Secure Prescription Signing: 40 prescriptions per 15 mins per IP (protects doctor password re-auth)
export const prescriptionLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  max: 40,
  message: "Prescription rate limit reached. Please wait before signing more prescriptions.",
});

/* ==========================================================================
   3. ORGANIZATION & STAFF INVITATIONS
   ========================================================================== */

// Staff Invitations: 30 invites per hour per IP
export const staffInviteLimiter = createLimiter({
  windowMs: 60 * 60 * 1000,
  max: 30,
  message: "Staff invitation limit reached. Please try again in an hour.",
});

// Accept Staff / Patient Activation: 15 attempts per 15 mins per IP
export const acceptInviteLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  max: 15,
  message: "Too many activation attempts. Please try again in 15 minutes.",
});

// Create Workspace: 10 workspaces per hour per IP
export const createOrgLimiter = createLimiter({
  windowMs: 60 * 60 * 1000,
  max: 10,
  message: "Organization creation limit reached. Please try again in an hour.",
});

/* ==========================================================================
   4. PATIENT ONBOARDING & HMO ENROLLMENT
   ========================================================================== */

// Patient Onboarding at Hospital: 50 registrations per 15 mins per IP
export const patientOnboardLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  max: 50,
  message: "Patient registration limit reached. Please try again shortly.",
});

// HMO Enrollee Registration: 60 enrollments per 15 mins per IP
export const hmoEnrollmentLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  max: 60,
  message: "HMO enrollee registration limit reached. Please try again shortly.",
});
