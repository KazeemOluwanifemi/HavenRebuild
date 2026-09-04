import { z } from "zod";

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

// ================= AUTH SCHEMAS =================
export const signUpSchema = z.object({
  firstName: z.string().trim().min(3, "First name must be at least 3 characters"),
  lastName: z.string().trim().min(3, "Last name must be at least 3 characters"),
  email: z.string().trim().email("Enter a valid email address"),
  accountType: z.enum(["PATIENT", "ORGANIZATION"]),
  password: passwordValidation,
});

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export const verifyEmailSchema = z.object({
  token: z.string().trim().min(1, "Verification code is required"),
  email: z.string().trim().email().optional(),
});

export const resendVerificationSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
});

export const resetPasswordSchema = z.object({
  token: z.string().trim().min(1, "Reset token is required"),
  password: passwordValidation,
});

// ================= ORGANIZATION SCHEMAS =================
export const createOrgSchema = z.object({
  name: z.string().trim().min(3, "Organization name must be at least 3 characters"),
  email: z.string().trim().email("Enter a valid email address"),
  phone: z.string().regex(/^0\d{10}$/, "Enter a valid 11-digit phone number (e.g. 08012345678)"),
  address: z.string().trim().min(3, "Address is required"),
  city: z.string().trim().min(3, "City is required"),
  state: z.string().trim().min(3, "State is required"),
  orgType: z.enum(["HOSPITAL", "HMO", "EMPLOYER"]),
});

export const inviteStaffSchema = z.object({
  email: z.string().trim().email("Valid staff email required"),
  role: z.enum([
    "ORG_ADMIN",
    "STAFF",
    "HMO_ADMIN",
    "HMO_OFFICER",
    "PROVIDER_ADMIN",
    "DOCTOR",
  ]),
});

export const acceptInvitationSchema = z
  .object({
    token: z.string().trim().min(1, "Invitation token is required"),
    password: passwordValidation,
    confirmPassword: z.string().min(1, "Please confirm your password"),
    firstName: z.string().trim().min(2, "First name must be at least 2 characters").optional(),
    lastName: z.string().trim().min(2, "Last name must be at least 2 characters").optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

// ================= PATIENT SCHEMAS =================
export const onboardPatientSchema = z.object({
  firstName: z.string().trim().min(2, "First name is required"),
  lastName: z.string().trim().min(2, "Last name is required"),
  email: z.string().trim().email("Valid email address is required"),
  phone: z.string().trim().optional(),
  dateOfBirth: z.string().optional(),
  gender: z.enum(["MALE", "FEMALE", "OTHER"]).optional(),
  hospitalNumber: z.string().trim().optional(),
});

export const appointmentRequestSchema = z.object({
  hospitalId: z.coerce.number().int().positive("Please select a hospital"),
  hmoId: z.coerce.number().int().positive("Please select an HMO"),
  scheduledAt: z.string().min(1, "Scheduled date/time is required"),
  type: z.enum(["REQUEST", "CANCEL", "RESCHEDULE"]).default("REQUEST"),
  service: z.enum(["CONSULTATION", "IMMUNIZATION", "MEDICATION"]),
  userId: z.coerce.number().int().positive(),
});

// ================= CLINICAL SCHEMAS =================
export const eligibilityCheckSchema = z.object({
  hmoNumber: z.string().trim().min(1, "HMO Number is required"),
  providerId: z.coerce.number().int().positive("Valid provider ID is required"),
});

export const createDiagnosisSchema = z.object({
  diagnosis: z.string().trim().min(3, "Detailed clinical diagnosis is required"),
});

export const createPrescriptionSchema = z.object({
  medication: z.string().trim().min(2, "Medication name is required"),
  dosage: z.string().trim().min(1, "Dosage is required (e.g. 500mg)"),
  frequency: z.string().trim().min(1, "Frequency is required (e.g. Twice daily)"),
  duration: z.string().trim().min(1, "Duration is required (e.g. 5 days)"),
  confirmPassword: z.string().min(1, "Doctor password is required for secondary verification"),
});

// ================= HMO SCHEMAS =================
export const createHmoPlanSchema = z.object({
  name: z.string().trim().min(2, "Plan name is required"),
  description: z.string().trim().optional(),
});

export const requestEmployerPartnershipSchema = z.object({
  employerId: z.coerce.number().int().positive("Valid employer ID is required"),
});

export const respondEmployerPartnershipSchema = z.object({
  status: z.enum(["ACTIVE", "REJECTED"]),
});

export const connectProviderSchema = z.object({
  providerId: z.coerce.number().int().positive("Valid hospital/provider ID is required"),
});

export const enrollPatientSchema = z.object({
  patientId: z.coerce.number().int().positive("Patient ID is required"),
  employerHmoId: z.coerce.number().int().positive("Employer partnership is required"),
  planId: z.coerce.number().int().positive("HMO plan is required"),
  hmoNumber: z.string().trim().optional(),
});
