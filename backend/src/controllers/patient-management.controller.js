import { AppError } from "../utils/AppError.js";
import { onboardPatientSchema } from "../schema/patient_mgmt.schema.js";
import {
  onboardPatientService,
  listHospitalPatientsService,
} from "../services/patient-management.service.js";

/**
 * Onboard patient to hospital registry
 */
export const onboardPatientController = async (req, res, next) => {
  try {
    const hospitalId = req.organizationId;
    const validatedData = onboardPatientSchema.safeParse(req.body);

    if (!validatedData.success) {
      throw new AppError("Invalid input data", 422, validatedData.error.flatten());
    }

    const result = await onboardPatientService({
      hospitalId,
      data: validatedData.data,
    });

    res.status(201).json({
      success: true,
      message: "Patient onboarded successfully and registration email dispatched",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * List all patients registered at this hospital
 */
export const listHospitalPatientsController = async (req, res, next) => {
  try {
    const hospitalId = req.organizationId;
    const search = req.query.search;

    const patients = await listHospitalPatientsService({
      hospitalId,
      search,
    });

    res.status(200).json({
      success: true,
      data: patients,
    });
  } catch (error) {
    next(error);
  }
};
