import express from "express"
import { appointmentController } from "../controllers/appointment_controller.js";

export const patientRoutes = express.Router();
patientRoutes.post("/request-appointment", appointmentController)
console.log("patient route controller reached")