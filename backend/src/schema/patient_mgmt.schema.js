import { z } from "zod";

export const onboardPatientSchema = z.object({
  firstName: z.string().trim().min(2, "First name is required"),
  lastName: z.string().trim().min(2, "Last name is required"),
  email: z.string().trim().email("Valid email address is required"),
  phone: z.string().trim().optional(),
  dateOfBirth: z.coerce.date().optional(),
  gender: z.enum(["MALE", "FEMALE", "OTHER"]).optional(),
  hospitalNumber: z.string().trim().min(1).optional(),
});
