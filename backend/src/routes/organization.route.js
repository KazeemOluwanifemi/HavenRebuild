import express from "express";
import {
  createOrganizationController,
  getUserWorkspacesController,
  getOrganizationDetailsController,
  getOrganizationMembersController,
  leaveOrganizationController,
} from "../controllers/organization.controller.js";
import {
  inviteStaffController,
  getInvitationDetailsController,
  acceptInvitationController,
  listOrgInvitationsController,
  revokeInvitationController,
} from "../controllers/invitation.controller.js";
import { checkAuth } from "../middleware/auth.middleware.js";
import { requireOrgRole } from "../middleware/rbac.middleware.js";
import {
  createOrgLimiter,
  staffInviteLimiter,
  acceptInviteLimiter,
} from "../middleware/rate-limit.middleware.js";

export const orgRoutes = express.Router();

const adminRoles = ["ORG_ADMIN", "HMO_ADMIN", "PROVIDER_ADMIN"];

// Create organization workspace
orgRoutes.post(
  "/create",
  checkAuth,
  createOrgLimiter,
  createOrganizationController,
);

// User workspaces (all organizations the authenticated user belongs to)
orgRoutes.get("/my-workspaces", checkAuth, getUserWorkspacesController);

// Verify invitation details preview (Public)
orgRoutes.get(
  "/invitations/verify/:token",
  acceptInviteLimiter,
  getInvitationDetailsController,
);

// Accept invitation & set password (Public / Token-authenticated)
orgRoutes.post(
  "/invitations/accept",
  acceptInviteLimiter,
  acceptInvitationController,
);

// Organization staff invitation management (Admin only)
orgRoutes.post(
  "/:orgId/invitations",
  checkAuth,
  requireOrgRole(adminRoles),
  staffInviteLimiter,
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

// Leave organization workspace
orgRoutes.post(
  "/:orgId/leave",
  checkAuth,
  requireOrgRole(),
  leaveOrganizationController,
);
