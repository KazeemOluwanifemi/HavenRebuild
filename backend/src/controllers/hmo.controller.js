import { AppError } from "../utils/AppError.js";
import {
  createHmoPlanSchema,
  requestEmployerPartnershipSchema,
  respondEmployerPartnershipSchema,
  connectProviderSchema,
  enrollPatientSchema,
} from "../schema/hmo.schema.js";
import {
  createHmoPlanService,
  listHmoPlansService,
  requestEmployerPartnershipService,
  respondEmployerPartnershipService,
  listPartnershipsService,
  connectProviderService,
  listHmoProvidersService,
  enrollPatientService,
  listHmoEnrollmentsService,
} from "../services/hmo.service.js";

/**
 * Create HMO Plan
 */
export const createHmoPlanController = async (req, res, next) => {
  try {
    const hmoId = req.organizationId;
    const validatedData = createHmoPlanSchema.safeParse(req.body);

    if (!validatedData.success) {
      throw new AppError("Invalid input data", 422, validatedData.error.flatten());
    }

    const plan = await createHmoPlanService(hmoId, validatedData.data);

    res.status(201).json({
      success: true,
      message: "HMO plan created successfully",
      data: plan,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * List HMO Plans
 */
export const listHmoPlansController = async (req, res, next) => {
  try {
    const hmoId = req.organizationId;
    const plans = await listHmoPlansService(hmoId);

    res.status(200).json({
      success: true,
      data: plans,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Request Employer Partnership (HMO Initiates)
 */
export const requestEmployerPartnershipController = async (req, res, next) => {
  try {
    const hmoId = req.organizationId;
    const validatedData = requestEmployerPartnershipSchema.safeParse(req.body);

    if (!validatedData.success) {
      throw new AppError("Invalid input data", 422, validatedData.error.flatten());
    }

    const partnership = await requestEmployerPartnershipService(
      hmoId,
      validatedData.data.employerId
    );

    res.status(201).json({
      success: true,
      message: "Partnership request submitted to employer",
      data: partnership,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Respond to Partnership Request (Employer Responds)
 */
export const respondEmployerPartnershipController = async (req, res, next) => {
  try {
    const employerId = req.organizationId;
    const partnershipId = parseInt(req.params.partnershipId, 10);
    const validatedData = respondEmployerPartnershipSchema.safeParse(req.body);

    if (!validatedData.success) {
      throw new AppError("Invalid input data", 422, validatedData.error.flatten());
    }

    const result = await respondEmployerPartnershipService(
      employerId,
      partnershipId,
      validatedData.data.status
    );

    res.status(200).json({
      success: true,
      message: `Partnership request ${validatedData.data.status.toLowerCase()} successfully`,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * List Partnerships (For HMO or Employer)
 */
export const listPartnershipsController = async (req, res, next) => {
  try {
    const orgId = req.organizationId;
    const orgType = req.organization.type;

    const partnerships = await listPartnershipsService(orgId, orgType);

    res.status(200).json({
      success: true,
      data: partnerships,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Connect Hospital to HMO Network
 */
export const connectProviderController = async (req, res, next) => {
  try {
    const hmoId = req.organizationId;
    const validatedData = connectProviderSchema.safeParse(req.body);

    if (!validatedData.success) {
      throw new AppError("Invalid input data", 422, validatedData.error.flatten());
    }

    const networkLink = await connectProviderService(hmoId, validatedData.data.providerId);

    res.status(201).json({
      success: true,
      message: "Hospital connected to HMO provider network",
      data: networkLink,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * List HMO Providers in Network
 */
export const listHmoProvidersController = async (req, res, next) => {
  try {
    const hmoId = req.organizationId;
    const providers = await listHmoProvidersService(hmoId);

    res.status(200).json({
      success: true,
      data: providers,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Enroll Patient in HMO
 */
export const enrollPatientController = async (req, res, next) => {
  try {
    const hmoId = req.organizationId;
    const validatedData = enrollPatientSchema.safeParse(req.body);

    if (!validatedData.success) {
      throw new AppError("Invalid input data", 422, validatedData.error.flatten());
    }

    const enrollment = await enrollPatientService(hmoId, validatedData.data);

    res.status(201).json({
      success: true,
      message: "Enrollee registered successfully",
      data: enrollment,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * List HMO Enrollments
 */
export const listHmoEnrollmentsController = async (req, res, next) => {
  try {
    const hmoId = req.organizationId;
    const search = req.query.search;

    const enrollments = await listHmoEnrollmentsService(hmoId, { search });

    res.status(200).json({
      success: true,
      data: enrollments,
    });
  } catch (error) {
    next(error);
  }
};
