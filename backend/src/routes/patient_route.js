import express from "express"
import { appointmentCancelController } from "../controllers/appointment_cancel_controller.js";
import { appointmentRequestController } from "../controllers/appointment_request_controller.js";
import { appointmentRescheduleController } from "../controllers/appointment_reschedule_controller.js";
import { appointmentController } from "../controllers/appointment_controller.js";

export const patientRoutes = express.Router();
patientRoutes.post("/request-appointment", appointmentController)
patientRoutes.put("/cancel-appointment", appointmentController)
patientRoutes.put("/reschedule-appointment", appointmentController)
console.log("patient route controller reached")