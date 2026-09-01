import { z } from "zod";

export const eligibilityCheckSchema = z.object({
  hmoNumber: z.string().trim().min(1, "HMO Number is required"),
  providerId: z.number().int().positive("Valid provider ID is required"),
});

export const createDiagnosisSchema = z.object({
  diagnosis: z.string().trim().min(3, "Detailed diagnosis description is required"),
});

export const createPrescriptionSchema = z.object({
  medication: z.string().trim().min(2, "Medication name is required"),
  dosage: z.string().trim().min(1, "Dosage is required"),
  frequency: z.string().trim().min(1, "Frequency is required (e.g. Twice daily)"),
  duration: z.string().trim().min(1, "Duration is required (e.g. 5 days)"),
  confirmPassword: z.string().min(1, "Doctor password is required for secondary verification"),
});
