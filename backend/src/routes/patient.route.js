import express from "express";
import { appointmentController } from "../controllers/appointment.controller.js";
import {
  getPatientProfileController,
  getPatientPrescriptionsController,
} from "../controllers/patient-portal.controller.js";
import {
  verifyPatientActivationController,
  activatePatientAccountController,
} from "../controllers/patient-management.controller.js";
import { checkAuth } from "../middleware/auth.middleware.js";

export const patientRoutes = express.Router();

// Public patient activation endpoints
patientRoutes.get("/activate/verify", verifyPatientActivationController);
patientRoutes.post("/activate", activatePatientAccountController);

// Existing Appointment Endpoints (Constraint #2: Preserved intact)
patientRoutes.post("/request-appointment", appointmentController);
patientRoutes.put("/cancel-appointment", appointmentController);
patientRoutes.put("/reschedule-appointment", appointmentController);

// Patient Self-Service Portal Endpoints
patientRoutes.get("/me", checkAuth, getPatientProfileController);
patientRoutes.get("/prescriptions", checkAuth, getPatientPrescriptionsController);