import express from "express";
import {
  checkHmoEligibilityController,
  createDiagnosisController,
  createPrescriptionController,
  getAppointmentClinicalSummaryController,
} from "../controllers/clinical.controller.js";
import { checkAuth } from "../middleware/auth.middleware.js";
import { requireOrgRole } from "../middleware/rbac.middleware.js";
import {
  eligibilityCheckLimiter,
  prescriptionLimiter,
} from "../middleware/rate-limit.middleware.js";

export const clinicalRoutes = express.Router();

const doctorRoles = ["DOCTOR", "PROVIDER_ADMIN"];
const clinicalStaffRoles = ["DOCTOR", "PROVIDER_ADMIN", "STAFF"];

// 1. Instant HMO Eligibility Check
clinicalRoutes.post(
  "/eligibility-check",
  checkAuth,
  eligibilityCheckLimiter,
  checkHmoEligibilityController,
);

// 2. Clinical Diagnosis for an Appointment
clinicalRoutes.post(
  "/appointments/:appointmentId/diagnosis",
  checkAuth,
  requireOrgRole(doctorRoles),
  createDiagnosisController,
);

// 3. Secure Prescription with Secondary Credential Verification
clinicalRoutes.post(
  "/appointments/:appointmentId/prescription",
  checkAuth,
  requireOrgRole(["DOCTOR", "PROVIDER_ADMIN"]),
  prescriptionLimiter,
  createPrescriptionController,
);

// 4. Clinical Summary of an Appointment
clinicalRoutes.get(
  "/appointments/:appointmentId/summary",
  checkAuth,
  requireOrgRole(clinicalStaffRoles),
  getAppointmentClinicalSummaryController,
);
