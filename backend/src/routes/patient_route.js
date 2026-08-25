import express from "express"
import { appointmentCancelController } from "../controllers/appointment_cancel_controller.js";
import { appointmentRequestController } from "../controllers/appointment_request_controller.js";

export const patientRoutes = express.Router();
patientRoutes.post("/request-appointment", appointmentRequestController)
patientRoutes.post("/cancel-appointment", appointmentCancelController)
console.log("patient route controller reached")