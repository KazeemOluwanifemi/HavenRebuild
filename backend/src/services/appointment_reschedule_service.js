import prisma from "../../lib/prisma.js"
import { AppError } from "../utils/AppError.js"

export async function appointmentReschedule(
    {
        hospitalId,
        hmoId,
        scheduledAt,
        type,
        service,
        userId
    }
) {
    try {
        const newCancelAppointment = await prisma.appointment.create({
            data: {
                hospitalId,
                hmoId,
                scheduledAt,
                type,
                service,
                userId
            }
        })
        return newCancelAppointment
    } catch(error) {
        console.log(error)
        throw new AppError("internal server error", 500)
    }
}