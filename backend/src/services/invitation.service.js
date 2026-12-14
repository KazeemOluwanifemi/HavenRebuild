import crypto from "crypto";
import prisma from "../../lib/prisma.js";
import { AppError } from "../utils/AppError.js";
import { sendStaffInvitationEmail } from "../../email/email.js";

/**
 * Create and send an organization staff invitation
 */
export const inviteStaffService = async ({ organizationId, email, role }) => {
  const normalizedEmail = email.toLowerCase().trim();

  // Find organization details
  const organization = await prisma.organization.findUnique({
    where: { id: organizationId },
  });

  if (!organization) {
    throw new AppError("Organization not found", 404);
  }

  // Check if target user is already an active member of this organization
  const existingUser = await prisma.user.findUnique({
    where: { email: normalizedEmail },
    include: {
      organizationMembers: {
        where: { organizationId },
      },
    },
  });

  if (existingUser && existingUser.organizationMembers.length > 0) {
    const member = existingUser.organizationMembers[0];
    if (member.status === "ACTIVE") {
      throw new AppError("User is already an active member of this organization", 409);
    }
  }

  // Check for any existing active pending invitation and revoke it
  await prisma.organizationInvitation.updateMany({
    where: {
      organizationId,
      email: normalizedEmail,
      status: "PENDING",
    },
    data: {
      status: "REVOKED",
    },
  });

  // Generate secure token and 48-hour expiration
  const token = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + 48 * 60 * 60 * 1000);

  const invitation = await prisma.organizationInvitation.create({
    data: {
      organizationId,
      email: normalizedEmail,
      role,
      token,
      expiresAt,
      status: "PENDING",
    },
  });

  // Construct invite URL (configured via FRONTEND_URL or default)
  const baseUrl = process.env.FRONTEND_URL || "http://localhost:3000";
  const inviteUrl = `${baseUrl}/?token=${token}`;

  // Send invitation email via Brevo
  await sendStaffInvitationEmail(normalizedEmail, organization.name, role, inviteUrl);

  return {
    id: invitation.id,
    email: invitation.email,
    role: invitation.role,
    expiresAt: invitation.expiresAt,
    status: invitation.status,
  };
};

/**
 * Verify an invitation before the recipient creates an account.
 */
export const verifyInvitationService = async (token) => {
  const invitation = await prisma.organizationInvitation.findUnique({
    where: { token },
    include: { organization: true },
  });

  if (!invitation || invitation.status !== "PENDING") {
    throw new AppError("Invalid or already used invitation", 400);
  }
  if (new Date() > new Date(invitation.expiresAt)) {
    throw new AppError("Invitation token has expired", 400);
  }

  return {
    email: invitation.email,
    role: invitation.role,
    organization: {
      id: invitation.organization.id,
      name: invitation.organization.name,
      type: invitation.organization.type,
    },
  };
};

/**
 * Accept staff invitation and link authenticated user to OrganizationMember
 */
export const acceptInvitationService = async ({ token, userId }) => {
  if (!token) {
    throw new AppError("Invitation token is required", 400);
  }

  const invitation = await prisma.organizationInvitation.findUnique({
    where: { token },
    include: {
      organization: true,
    },
  });

  if (!invitation) {
    throw new AppError("Invalid invitation token", 404);
  }

  if (invitation.status !== "PENDING") {
    throw new AppError(`Invitation has already been ${invitation.status.toLowerCase()}`, 400);
  }

  if (new Date() > new Date(invitation.expiresAt)) {
    await prisma.organizationInvitation.update({
      where: { id: invitation.id },
      data: { status: "EXPIRED" },
    });
    throw new AppError("Invitation token has expired", 400);
  }

  // Get user info
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    throw new AppError("Authenticated user not found", 404);
  }

  // Ensure user email matches invitation email for safety
  if (user.email.toLowerCase() !== invitation.email.toLowerCase()) {
    throw new AppError(
      `This invitation was issued to ${invitation.email}. Please sign in with the invited email.`,
      403
    );
  }

  // Create or activate organization membership
  const member = await prisma.organizationMember.upsert({
    where: {
      userId_organizationId: {
        userId,
        organizationId: invitation.organizationId,
      },
    },
    create: {
      userId,
      organizationId: invitation.organizationId,
      role: invitation.role,
      status: "ACTIVE",
    },
    update: {
      role: invitation.role,
      status: "ACTIVE",
    },
    include: {
      organization: true,
    },
  });

  // Mark invitation as accepted
  await prisma.organizationInvitation.update({
    where: { id: invitation.id },
    data: { status: "ACCEPTED" },
  });

  return {
    organization: {
      id: member.organization.id,
      name: member.organization.name,
      type: member.organization.type,
    },
    role: member.role,
    status: member.status,
  };
};

/**
 * List all invitations for an organization
 */
export const listOrgInvitationsService = async (organizationId) => {
  return await prisma.organizationInvitation.findMany({
    where: { organizationId },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      email: true,
      role: true,
      status: true,
      expiresAt: true,
      createdAt: true,
    },
  });
};

/**
 * Revoke a pending invitation
 */
export const revokeInvitationService = async (organizationId, invitationId) => {
  const invitation = await prisma.organizationInvitation.findFirst({
    where: {
      id: invitationId,
      organizationId,
      status: "PENDING",
    },
  });

  if (!invitation) {
    throw new AppError("Pending invitation not found", 404);
  }

  await prisma.organizationInvitation.update({
    where: { id: invitation.id },
    data: { status: "REVOKED" },
  });

  return { message: "Invitation revoked successfully" };
};
