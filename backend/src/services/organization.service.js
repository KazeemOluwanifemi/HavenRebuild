import prisma from "../../lib/prisma.js";
import { AppError } from "../utils/AppError.js";
import { v4 as uuidv4 } from "uuid";

/**
 * Create a new Organization workspace and set creator as ORG_ADMIN
 */
export const createOrganizationService = async (
  userId,
  { name, email, phone, address, city, state, orgType }
) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new AppError("Unauthorized: User not found", 401);

  // Map appropriate initial admin role based on org type
  let initialRole = "ORG_ADMIN";
  if (orgType === "HMO") initialRole = "HMO_ADMIN";
  else if (orgType === "HOSPITAL") initialRole = "PROVIDER_ADMIN";

  const newOrg = await prisma.organization.create({
    data: {
      uuid: uuidv4(),
      name,
      email,
      phone,
      address,
      city,
      state,
      type: orgType,
      organizationMembers: {
        create: {
          uuid: uuidv4(),
          userId,
          role: initialRole,
          status: "ACTIVE",
        },
      },
    },
    include: {
      organizationMembers: true,
    },
  });

  return newOrg;
};

/**
 * List all organization workspaces the authenticated user belongs to
 */
export const getUserWorkspacesService = async (userId) => {
  const memberships = await prisma.organizationMember.findMany({
    where: {
      userId,
      status: "ACTIVE",
    },
    include: {
      organization: {
        select: {
          id: true,
          uuid: true,
          name: true,
          type: true,
          email: true,
          phone: true,
          address: true,
          city: true,
          state: true,
          isActive: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return memberships.map((m) => ({
    organizationId: m.organization.id,
    organizationUuid: m.organization.uuid,
    organizationName: m.organization.name,
    organizationType: m.organization.type,
    role: m.role,
    status: m.status,
    joinedAt: m.createdAt,
    details: m.organization,
  }));
};

/**
 * Get organization workspace details
 */
export const getOrganizationDetailsService = async (organizationId) => {
  const org = await prisma.organization.findUnique({
    where: { id: organizationId },
    include: {
      _count: {
        select: {
          organizationMembers: true,
          hospitalPatients: true,
          hmoPlans: true,
        },
      },
    },
  });

  if (!org) {
    throw new AppError("Organization not found", 404);
  }

  return org;
};

/**
 * List all active staff/members of an organization
 */
export const getOrganizationMembersService = async (organizationId) => {
  return await prisma.organizationMember.findMany({
    where: { organizationId },
    include: {
      user: {
        select: {
          id: true,
          uuid: true,
          firstName: true,
          lastName: true,
          email: true,
        },
      },
    },
    orderBy: { createdAt: "asc" },
  });
};
