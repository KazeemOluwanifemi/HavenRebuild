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
    type: z.string().trim().min(6, "appointment request type required"),
    service: z.string().trim().min(10, "healthcare service type required"),
    userId: z.int().positive("a user is required")
}) 