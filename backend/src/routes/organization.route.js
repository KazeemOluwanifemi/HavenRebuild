import express from "express";
import {
  createOrganizationController,
  getUserWorkspacesController,
  getOrganizationDetailsController,
  getOrganizationMembersController,
} from "../controllers/organization.controller.js";
import {
  inviteStaffController,
  acceptInvitationController,
  listOrgInvitationsController,
  revokeInvitationController,
  verifyInvitationController,
} from "../controllers/invitation.controller.js";
import { checkAuth } from "../middleware/auth.middleware.js";
import { requireOrgRole } from "../middleware/rbac.middleware.js";

export const orgRoutes = express.Router();

orgRoutes.get("/invitations/verify/:token", verifyInvitationController);

const adminRoles = ["ORG_ADMIN", "HMO_ADMIN", "PROVIDER_ADMIN"];

// Create organization workspace
orgRoutes.post("/create", checkAuth, createOrganizationController);

// User workspaces (all organizations the authenticated user belongs to)
orgRoutes.get("/my-workspaces", checkAuth, getUserWorkspacesController);

// Accept invitation (authenticated user accepting an invitation)
orgRoutes.post("/invitations/accept", checkAuth, acceptInvitationController);

// Organization staff invitation management (Admin only)
orgRoutes.post(
  "/:orgId/invitations",
  checkAuth,
  requireOrgRole(adminRoles),
  inviteStaffController,
);

orgRoutes.get(
  "/:orgId/invitations",
  checkAuth,
  requireOrgRole(adminRoles),
  listOrgInvitationsController,
);

orgRoutes.delete(
  "/:orgId/invitations/:invitationId",
  checkAuth,
  requireOrgRole(adminRoles),
  revokeInvitationController,
);

// Organization workspace details & member directory
orgRoutes.get(
  "/:orgId",
  checkAuth,
  requireOrgRole(),
  getOrganizationDetailsController,
);

orgRoutes.get(
  "/:orgId/members",
  checkAuth,
  requireOrgRole(),
  getOrganizationMembersController,
);
