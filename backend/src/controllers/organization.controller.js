import { AppError } from "../utils/AppError.js";
import { createOrgSchema } from "../schema/org.schema.js";
import {
  createOrganizationService,
  getUserWorkspacesService,
  getOrganizationDetailsService,
  getOrganizationMembersService,
  leaveOrganizationService,
} from "../services/organization.service.js";

/**
 * Create a new Organization workspace
 */
export const createOrganizationController = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const validateInput = createOrgSchema.safeParse(req.body);
    if (!validateInput.success) {
      throw new AppError(
        "invalid input data",
        422,
        validateInput.error.flatten(),
      );
    }
    const newOrg = await createOrganizationService(userId, validateInput.data);
    res.status(201).json({
      success: true,
      message: "organization created successfully",
      data: newOrg,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get all organization workspaces the authenticated user belongs to
 */
export const getUserWorkspacesController = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const workspaces = await getUserWorkspacesService(userId);

    res.status(200).json({
      success: true,
      data: workspaces,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get organization details
 */
export const getOrganizationDetailsController = async (req, res, next) => {
  try {
    const organizationId = req.organizationId;
    const org = await getOrganizationDetailsService(organizationId);

    res.status(200).json({
      success: true,
      data: org,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * List all members of an organization workspace
 */
export const getOrganizationMembersController = async (req, res, next) => {
  try {
    const organizationId = req.organizationId;
    const members = await getOrganizationMembersService(organizationId);

    res.status(200).json({
      success: true,
      data: members,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Leave an organization workspace
 */
export const leaveOrganizationController = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const organizationId = req.organizationId;
    const result = await leaveOrganizationService(userId, organizationId);

    res.status(200).json({
      success: true,
      message: result.message,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
