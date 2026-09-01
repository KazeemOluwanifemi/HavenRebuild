import { z } from "zod";

export const createHmoPlanSchema = z.object({
  name: z.string().trim().min(2, "Plan name is required"),
  description: z.string().trim().optional(),
});

export const requestEmployerPartnershipSchema = z.object({
  employerId: z.number().int().positive("Valid employer ID is required"),
});

export const respondEmployerPartnershipSchema = z.object({
  status: z.enum(["ACTIVE", "REJECTED"], {
    errorMap: () => ({ message: "Status must be either ACTIVE or REJECTED" }),
  }),
});

export const connectProviderSchema = z.object({
  providerId: z.number().int().positive("Valid hospital/provider ID is required"),
});

export const enrollPatientSchema = z.object({
  patientId: z.number().int().positive("Valid patient ID is required"),
  employerHmoId: z.number().int().positive("Valid Employer-HMO partnership ID is required"),
  planId: z.number().int().positive("Valid HMO plan ID is required"),
  hmoNumber: z.string().trim().min(3).optional(),
});
