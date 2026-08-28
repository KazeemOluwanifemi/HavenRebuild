import { AppError } from "../utils/AppError.js";
import { appointmentSchema } from "../schema/appointment_schema.js";
import { appointmentCancel } from "../services/appointment_cancel_service.js";

export const appointmentCancelController = async(req, res, next) => {
    console.log("controller reached")
    try {
        const validData = appointmentSchema.safeParse(req.body)

        if (!validData.success) {
            throw new AppError("Invalid request made", 400)

        }

        console.log("cancel payload is valid")
        const newAppointmentCancel = await appointmentCancel(validData.data)
        console.log("cancel service function reached")

        res.status(201).json({
            success: true,
            data: newAppointmentCancel
        })

    } catch(error) {
        next(error)
    }
}