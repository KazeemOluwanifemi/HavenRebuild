import { z } from "zod";
const OrganizationType = ["EMPLOYER", "HMO", "HOSPITAL"];
export const createOrgSchema = z.object({
  name: z.string().trim().min(3, "first name required"),
  email: z.string().email("Invalid email address"),
  phone: z.string().regex(/^0\d{10}$/, "Enter a valid 11-digit phone number"),
  address: z.string().trim().min(3, "address required"),
  city: z.string().trim().min(3, "city required"),
  state: z.string().trim().min(3, "state required"),
  orgType: z.enum(OrganizationType),
});
