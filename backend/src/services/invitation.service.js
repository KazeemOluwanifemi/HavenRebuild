import crypto from "crypto";
import bcrypt from "bcrypt";
import { v4 as uuidv4 } from "uuid";
import prisma from "../../lib/prisma.js";
import { AppError } from "../utils/AppError.js";
import { sendStaffInvitationEmail } from "../../email/email.js";
import { generateCookies } from "../utils/cookies.js";

const sanitizeUser = (user) => {
  const {
    password,
    verificationToken,
    verificationTokenExpiry,
    resetToken,
    resetTokenExpiry,
    ...sanitized
  } = user;
  return sanitized;
};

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
      throw new AppError(
        "User is already an active member of this organization",
        409,
      );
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
  const inviteUrl = `${baseUrl}/accept-invitation?token=${token}`;

  // Send invitation email via CareVia mailer
  await sendStaffInvitationEmail(
    normalizedEmail,
    organization.name,
    role,
    inviteUrl,
  );

  return {
    id: invitation.id,
    email: invitation.email,
    role: invitation.role,
    expiresAt: invitation.expiresAt,
    status: invitation.status,
  };
};

/**
 * Verify invitation details (public preview on accept invitation page)
 */
export const getInvitationDetailsService = async (token) => {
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
    throw new AppError(
      `Invitation has already been ${invitation.status.toLowerCase()}`,
      400,
    );
  }

  if (new Date() > new Date(invitation.expiresAt)) {
    throw new AppError("Invitation token has expired", 400);
  }

  const existingUser = await prisma.user.findUnique({
    where: { email: invitation.email.toLowerCase().trim() },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
    },
  });

  return {
    email: invitation.email,
    role: invitation.role,
    organizationName: invitation.organization.name,
    organizationType: invitation.organization.type,
    organizationCity: invitation.organization.city,
    organizationState: invitation.organization.state,
    existingUser: !!existingUser,
    firstName: existingUser?.firstName || "",
    lastName: existingUser?.lastName || "",
  };
};

/**
 * Accept staff invitation and set password / join organization workspace
 */
export const acceptInvitationService = async (
  { token, password, firstName, lastName, userId },
  res,
) => {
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
    throw new AppError(
      `Invitation has already been ${invitation.status.toLowerCase()}`,
      400,
    );
  }

  if (new Date() > new Date(invitation.expiresAt)) {
    await prisma.organizationInvitation.update({
      where: { id: invitation.id },
      data: { status: "EXPIRED" },
    });
    throw new AppError("Invitation token has expired", 400);
  }

  const normalizedEmail = invitation.email.toLowerCase().trim();

  // Find user by invitation email (the email already in the system)
  let user = await prisma.user.findUnique({
    where: { email: normalizedEmail },
  });

  if (user) {
    // If user exists, update their password if provided and mark verified
    const updateData = {
      isEmailVerified: true,
      isActive: true,
    };
    if (password) {
      updateData.password = await bcrypt.hash(password, 12);
    }
    if (firstName && (!user.firstName || user.firstName === "Staff")) {
      updateData.firstName = firstName;
    }
    if (lastName && (!user.lastName || user.lastName === "Member")) {
      updateData.lastName = lastName;
    }

    user = await prisma.user.update({
      where: { id: user.id },
      data: updateData,
    });
  } else {
    // New user creation for the invited staff member
    if (!password) {
      throw new AppError(
        "Password is required to activate your staff account",
        400,
      );
    }
    const passwordHash = await bcrypt.hash(password, 12);

    user = await prisma.user.create({
      data: {
        uuid: uuidv4(),
        firstName: firstName || "Staff",
        lastName: lastName || "Member",
        email: normalizedEmail,
        password: passwordHash,
        accountType: "ORGANIZATION",
        isEmailVerified: true,
        isActive: true,
      },
    });
  }

  // Create or activate organization membership
  const member = await prisma.organizationMember.upsert({
    where: {
      userId_organizationId: {
        userId: user.id,
        organizationId: invitation.organizationId,
      },
    },
    create: {
      userId: user.id,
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

  // Generate session cookie & JWT token for the user
  let tokenString = null;
  if (res) {
    tokenString = generateCookies(user.id, res);
  }

  return {
    user: sanitizeUser(user),
    token: tokenString,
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
