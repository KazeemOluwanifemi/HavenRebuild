import prisma from "../../lib/prisma.js";

/**
 * Middleware to enforce tenant isolation and role-based access control (RBAC).
 * Must be preceded by checkAuth.
 *
 * @param {string[]} allowedRoles - Array of OrganizationRole enums allowed (e.g. ["ORG_ADMIN", "DOCTOR"]).
 * If empty, any active member of the organization is permitted.
 */
export const requireOrgRole = (allowedRoles = []) => {
  return async (req, res, next) => {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        return res.status(401).json({
          success: false,
          message: "Unauthorized: authentication required",
        });
      }

      // Extract organization context from params, header, or body
      const rawOrgId =
        req.params.orgId ||
        req.params.hospitalId ||
        req.params.hmoId ||
        req.params.employerId ||
        req.params.organizationId ||
        req.headers["x-organization-id"] ||
        req.body?.organizationId;

      const organizationId = parseInt(rawOrgId, 10);
      if (!organizationId || isNaN(organizationId)) {
        return res.status(400).json({
          success: false,
          message: "Organization ID is required in URL parameter, header (x-organization-id), or request body",
        });
      }

      // Verify active membership for the authenticated user
      const member = await prisma.organizationMember.findUnique({
        where: {
          userId_organizationId: {
            userId,
            organizationId,
          },
        },
        include: {
          organization: true,
        },
      });

      if (!member || member.status !== "ACTIVE") {
        return res.status(403).json({
          success: false,
          message: "Forbidden: You are not an active member of this organization",
        });
      }

      // Check role permissions if specified
      if (allowedRoles.length > 0 && !allowedRoles.includes(member.role)) {
        return res.status(403).json({
          success: false,
          message: `Forbidden: Requires one of the following roles: ${allowedRoles.join(", ")}`,
        });
      }

      // Attach organization and membership to request context
      req.orgMember = member;
      req.organization = member.organization;
      req.organizationId = organizationId;

      next();
    } catch (error) {
      console.error("RBAC middleware error:", error);
      return res.status(500).json({
        success: false,
        message: "Internal server error during authorization",
      });
    }
  };
};
