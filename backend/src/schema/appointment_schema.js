import { z } from "zod"

export const appointmentSchema = z.object({
    hospitalId: z.int().positive(),
    hmoId: z.int().positive(),
    scheduledAt: z.coerce.date().refine(
        (value) => value > new Date(),
        {
            message: "Appointment must be scheduled for a future date"
        }
    ),
    type: z.enum(["REQUEST", "CANCEL", "RESCHEDULE"]),
    service: z.enum(["CONSULTATION", "IMMUNIZATION", "MEDICATION"]),
    userId: z.int().positive("a user is required")
}) 