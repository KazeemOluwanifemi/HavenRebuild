import express from "express";
import {
  onboardPatientController,
  listHospitalPatientsController,
} from "../controllers/patient-management.controller.js";
import { checkAuth } from "../middleware/auth.middleware.js";
import { requireOrgRole } from "../middleware/rbac.middleware.js";

export const patientManagementRoutes = express.Router();

const hospitalStaffRoles = ["PROVIDER_ADMIN", "DOCTOR", "STAFF", "ORG_ADMIN"];

// Register a new patient under a hospital
patientManagementRoutes.post(
  "/:hospitalId/patients",
  checkAuth,
  requireOrgRole(hospitalStaffRoles),
  onboardPatientController,
);

// List patients registered under a hospital
patientManagementRoutes.get(
  "/:hospitalId/patients",
  checkAuth,
  requireOrgRole(hospitalStaffRoles),
  listHospitalPatientsController,
);
