import {
  getPatientProfileService,
  getPatientPrescriptionsService,
} from "../services/patient-portal.service.js";

/**
 * Get authenticated patient's profile, hospital registrations, and HMO coverages
 */
export const getPatientProfileController = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const profile = await getPatientProfileService(userId);

    res.status(200).json({
      success: true,
      data: profile,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get authenticated patient's prescription history
 */
export const getPatientPrescriptionsController = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const prescriptions = await getPatientPrescriptionsService(userId);

    res.status(200).json({
      success: true,
      data: prescriptions,
    });
  } catch (error) {
    next(error);
  }
};
