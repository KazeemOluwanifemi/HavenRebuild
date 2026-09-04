import { z } from "zod";
import { passwordValidation } from "./auth.schema.js";

const OrganizationRole = [
  "ORG_ADMIN",
  "STAFF",
  "HMO_ADMIN",
  "HMO_OFFICER",
  "PROVIDER_ADMIN",
  "DOCTOR",
];

export const inviteStaffSchema = z.object({
  email: z.string().trim().email("Valid staff email required"),
  role: z.enum(OrganizationRole, {
    errorMap: () => ({
      message: `Role must be one of: ${OrganizationRole.join(", ")}`,
    }),
  }),
});

export const acceptInvitationSchema = z.object({
  token: z.string().trim().min(1, "Invitation token is required"),
  password: passwordValidation.optional(),
  firstName: z.string().trim().min(2, "First name must be at least 2 characters").optional(),
  lastName: z.string().trim().min(2, "Last name must be at least 2 characters").optional(),
});
