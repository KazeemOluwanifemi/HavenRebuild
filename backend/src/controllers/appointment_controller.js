import { AppError } from "../utils/AppError.js";
import { appointmentSchema } from "../schema/appointment_schema.js";
import { appointmentRequest } from "../services/appointment_request_service.js";

export const appointmentController = async(req, res, next) => {
    console.log("controller reached")
    try {
        const validData = appointmentSchema.safeParse(req.body)

        if (!validData.success) {
            throw new AppError("Invalid request made", 400)

        }
        // call appointment service function based on appointment request type

        if(validData.data["type"].toLowerCase() == "request")
            {
                console.log("payload is valid")
                const newAppointment = await appointmentRequest(validData.data)

                console.log("service function reached")
                res.status(201).json({ success: true, 
                    message: "appointment requested successfully",
                    data: newAppointment
                })
            }

    } catch(error) {
        next(error)
    }
}