import { AppError } from "../utils/AppError.js";
import {
  inviteStaffSchema,
  acceptInvitationSchema,
} from "../schema/invitation.schema.js";
import {
  inviteStaffService,
  acceptInvitationService,
  listOrgInvitationsService,
  revokeInvitationService,
  verifyInvitationService,
} from "../services/invitation.service.js";

export const verifyInvitationController = async (req, res, next) => {
  try {
    const result = await verifyInvitationService(req.params.token);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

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
 * Accept staff invitation (Authenticated user)
 */
export const acceptInvitationController = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const validatedData = acceptInvitationSchema.safeParse(req.body);

    if (!validatedData.success) {
      throw new AppError("Invalid input data", 422, validatedData.error.flatten());
    }

    const result = await acceptInvitationService({
      token: validatedData.data.token,
      userId,
    });

    res.status(200).json({
      success: true,
      message: "Invitation accepted successfully. You have joined the workspace.",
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
