import express from "express";
import {
  onboardPatientController,
  listHospitalPatientsController,
  verifyPatientActivationController,
  activatePatientAccountController,
} from "../controllers/patient-management.controller.js";
import { checkAuth } from "../middleware/auth.middleware.js";
import { requireOrgRole } from "../middleware/rbac.middleware.js";
import {
  patientOnboardLimiter,
  acceptInviteLimiter,
} from "../middleware/rate-limit.middleware.js";

export const patientManagementRoutes = express.Router();

const hospitalStaffRoles = ["PROVIDER_ADMIN", "DOCTOR", "STAFF", "ORG_ADMIN"];

// Public patient activation endpoints
patientManagementRoutes.get(
  "/activate/verify",
  acceptInviteLimiter,
  verifyPatientActivationController,
);
patientManagementRoutes.post(
  "/activate",
  acceptInviteLimiter,
  activatePatientAccountController,
);

// Register a new patient under a hospital
patientManagementRoutes.post(
  "/:hospitalId/patients",
  checkAuth,
  requireOrgRole(hospitalStaffRoles),
  patientOnboardLimiter,
  onboardPatientController,
);

// List patients registered under a hospital
patientManagementRoutes.get(
  "/:hospitalId/patients",
  checkAuth,
  requireOrgRole(hospitalStaffRoles),
  listHospitalPatientsController,
);
