import jwt from "jsonwebtoken";
import { AppError } from "../utils/AppError.js";
import {
  inviteStaffSchema,
  acceptInvitationSchema,
} from "../schema/invitation.schema.js";
import {
  inviteStaffService,
  getInvitationDetailsService,
  acceptInvitationService,
  listOrgInvitationsService,
  revokeInvitationService,
} from "../services/invitation.service.js";

/**
 * Send staff invitation (Admin only)
 */
export const inviteStaffController = async (req, res, next) => {
  try {
    const organizationId = req.organizationId;
    const validatedData = inviteStaffSchema.safeParse(req.body);

    if (!validatedData.success) {
      throw new AppError("Invalid input data", 422, validatedData.error.flatten());
    }

    const invitation = await inviteStaffService({
      organizationId,
      email: validatedData.data.email,
      role: validatedData.data.role,
    });

    res.status(201).json({
      success: true,
      message: "Staff invitation sent successfully",
      data: invitation,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get invitation details for public acceptance view
 */
export const getInvitationDetailsController = async (req, res, next) => {
  try {
    const token = req.params.token || req.query.token;
    if (!token) {
      throw new AppError("Invitation token is required", 400);
    }

    const details = await getInvitationDetailsService(token);

    res.status(200).json({
      success: true,
      data: details,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Accept staff invitation and set password / join organization workspace
 */
export const acceptInvitationController = async (req, res, next) => {
  try {
    const validatedData = acceptInvitationSchema.safeParse(req.body);

    if (!validatedData.success) {
      throw new AppError("Invalid input data", 422, validatedData.error.flatten());
    }

    // Optional user ID from token if authenticated
    let userId = null;
    const authHeader = req.headers.authorization;
    const cookieToken = req.cookies?.token;
    const rawToken = cookieToken || (authHeader?.startsWith("Bearer ") ? authHeader.split(" ")[1] : null);
    if (rawToken) {
      try {
        const decoded = jwt.verify(rawToken, process.env.JWT_SECRET);
        userId = decoded.userId;
      } catch {
        // Ignore invalid session token
      }
    }

    const result = await acceptInvitationService(
      {
        token: validatedData.data.token,
        password: validatedData.data.password,
        firstName: validatedData.data.firstName,
        lastName: validatedData.data.lastName,
        userId,
      },
      res
    );

    res.status(200).json({
      success: true,
      message: "Invitation accepted successfully. Welcome to your organization workspace!",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * List all invitations for an organization
 */
export const listOrgInvitationsController = async (req, res, next) => {
  try {
    const organizationId = req.organizationId;
    const invitations = await listOrgInvitationsService(organizationId);

    res.status(200).json({
      success: true,
      data: invitations,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Revoke invitation
 */
export const revokeInvitationController = async (req, res, next) => {
  try {
    const organizationId = req.organizationId;
    const invitationId = parseInt(req.params.invitationId, 10);

    if (!invitationId || isNaN(invitationId)) {
      throw new AppError("Valid invitation ID required", 400);
    }

    const result = await revokeInvitationService(organizationId, invitationId);

    res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    next(error);
  }
};
