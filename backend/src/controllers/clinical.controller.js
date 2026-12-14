import { AppError } from "../utils/AppError.js";
import {
  eligibilityCheckSchema,
  createDiagnosisSchema,
  createPrescriptionSchema,
} from "../schema/clinical.schema.js";
import {
  checkHmoEligibilityService,
  createDiagnosisService,
  createPrescriptionService,
  getAppointmentClinicalSummaryService,
} from "../services/clinical.service.js";

/**
 * Check HMO Eligibility (Provider Hospital)
 */
export const checkHmoEligibilityController = async (req, res, next) => {
  try {
    const validatedData = eligibilityCheckSchema.safeParse(req.body);

    if (!validatedData.success) {
      throw new AppError("Invalid input data", 422, validatedData.error.flatten());
    }

    const result = await checkHmoEligibilityService(validatedData.data);

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Record Diagnosis (Doctor only)
 */
export const createDiagnosisController = async (req, res, next) => {
  try {
    const { appointmentId } = req.params;
    const validatedData = createDiagnosisSchema.safeParse(req.body);

    if (!validatedData.success) {
      throw new AppError("Invalid input data", 422, validatedData.error.flatten());
    }

    const diagnosis = await createDiagnosisService(
      appointmentId,
      validatedData.data.diagnosis
    );

    res.status(201).json({
      success: true,
      message: "Diagnosis recorded successfully",
      data: diagnosis,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Issue Prescription with Secondary Verification (Doctor only)
 */
export const createPrescriptionController = async (req, res, next) => {
  try {
    const { appointmentId } = req.params;
    const doctorUserId = req.user.userId;
    const validatedData = createPrescriptionSchema.safeParse(req.body);

    if (!validatedData.success) {
      throw new AppError("Invalid input data", 422, validatedData.error.flatten());
    }

    const prescription = await createPrescriptionService(
      appointmentId,
      validatedData.data,
      doctorUserId
    );

    res.status(201).json({
      success: true,
      message: "Prescription securely signed and issued",
      data: prescription,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get Clinical Summary
 */
export const getAppointmentClinicalSummaryController = async (req, res, next) => {
  try {
    const { appointmentId } = req.params;
    const summary = await getAppointmentClinicalSummaryService(appointmentId);

    res.status(200).json({
      success: true,
      data: summary,
    });
  } catch (error) {
    next(error);
  }
};
