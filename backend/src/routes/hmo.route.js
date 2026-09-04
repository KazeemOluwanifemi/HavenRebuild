import express from "express";
import {
  createHmoPlanController,
  listHmoPlansController,
  requestEmployerPartnershipController,
  respondEmployerPartnershipController,
  listPartnershipsController,
  connectProviderController,
  listHmoProvidersController,
  enrollPatientController,
  listHmoEnrollmentsController,
} from "../controllers/hmo.controller.js";
import { checkAuth } from "../middleware/auth.middleware.js";
import { requireOrgRole } from "../middleware/rbac.middleware.js";
import { hmoEnrollmentLimiter } from "../middleware/rate-limit.middleware.js";

export const hmoRoutes = express.Router();

const hmoAdminRoles = ["HMO_ADMIN", "ORG_ADMIN"];
const hmoStaffRoles = ["HMO_ADMIN", "HMO_OFFICER", "ORG_ADMIN"];
const employerAdminRoles = ["ORG_ADMIN", "STAFF"];

// 1. HMO Plans
hmoRoutes.post(
  "/:hmoId/plans",
  checkAuth,
  requireOrgRole(hmoAdminRoles),
  createHmoPlanController,
);

hmoRoutes.get(
  "/:hmoId/plans",
  checkAuth,
  requireOrgRole(),
  listHmoPlansController,
);

// 2. Employer-HMO Partnerships
hmoRoutes.post(
  "/:hmoId/employers/connect",
  checkAuth,
  requireOrgRole(hmoAdminRoles),
  requestEmployerPartnershipController,
);

hmoRoutes.post(
  "/:employerId/partnerships/:partnershipId/respond",
  checkAuth,
  requireOrgRole(employerAdminRoles),
  respondEmployerPartnershipController,
);

hmoRoutes.get(
  "/:orgId/partnerships",
  checkAuth,
  requireOrgRole(),
  listPartnershipsController,
);

// 3. HMO Provider Network
hmoRoutes.post(
  "/:hmoId/providers/connect",
  checkAuth,
  requireOrgRole(hmoAdminRoles),
  connectProviderController,
);

hmoRoutes.get(
  "/:hmoId/providers",
  checkAuth,
  requireOrgRole(),
  listHmoProvidersController,
);

// 4. HMO Enrollments
hmoRoutes.post(
  "/:hmoId/enrollments",
  checkAuth,
  requireOrgRole(hmoStaffRoles),
  hmoEnrollmentLimiter,
  enrollPatientController,
);

hmoRoutes.get(
  "/:hmoId/enrollments",
  checkAuth,
  requireOrgRole(hmoStaffRoles),
  listHmoEnrollmentsController,
);
