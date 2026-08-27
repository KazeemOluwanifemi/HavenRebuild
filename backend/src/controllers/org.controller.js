import { AppError } from "../utils/AppError.js";
import { createOrgSchema } from "../schema/org.schema.js";
import { createOrganizationService } from "../services/organization.service.js";
export const createOrganizationController = async (req, res, next) => {
  try {
    const userId = req.user.userId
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
