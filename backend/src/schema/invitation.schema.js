import { z } from "zod";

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
});
