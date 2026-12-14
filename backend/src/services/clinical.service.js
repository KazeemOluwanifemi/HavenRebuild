import bcrypt from "bcrypt";
import { v4 as uuidv4 } from "uuid";
import prisma from "../../lib/prisma.js";
import { AppError } from "../utils/AppError.js";

/**
 * 1. HMO Eligibility Verification Engine
 */
export const checkHmoEligibilityService = async ({ hmoNumber, providerId }) => {
  const normalizedNumber = hmoNumber.trim();

  // Find enrollment with attached plan, HMO, and employer
  const enrollment = await prisma.hMOEnrollment.findUnique({
    where: { hmoNumber: normalizedNumber },
    include: {
      patient: true,
      plan: {
        include: {
          hmo: true,
        },
      },
      employerHmo: {
        include: {
          employer: true,
        },
      },
    },
  });

  if (!enrollment) {
    return {
      status: "NOT_ELIGIBLE",
      eligible: false,
      reason: "No enrollee found with the provided HMO number",
    };
  }

  if (enrollment.status !== "ACTIVE") {
    return {
      status: "NOT_ELIGIBLE",
      eligible: false,
      reason: `Enrollee coverage status is currently ${enrollment.status}`,
    };
  }

  if (!enrollment.plan.isActive) {
    return {
      status: "NOT_ELIGIBLE",
      eligible: false,
      reason: "Attached HMO plan is currently inactive",
    };
  }

  // Verify provider is part of the HMO's active provider network
  const inNetwork = await prisma.hMOProvider.findUnique({
    where: {
      hmoId_providerId: {
        hmoId: enrollment.plan.hmoId,
        providerId,
      },
    },
  });

  if (!inNetwork || inNetwork.status !== "ACTIVE") {
    return {
      status: "NOT_ELIGIBLE",
      eligible: false,
      reason: `Provider hospital is not in the active network of ${enrollment.plan.hmo.name}`,
    };
  }

  return {
    status: "ELIGIBLE",
    eligible: true,
    enrollee: {
      id: enrollment.patient.id,
      name: `${enrollment.patient.firstName} ${enrollment.patient.lastName}`,
      email: enrollment.patient.email,
      hmoNumber: enrollment.hmoNumber,
      employer: enrollment.employerHmo.employer.name,
    },
    plan: {
      id: enrollment.plan.id,
      name: enrollment.plan.name,
      description: enrollment.plan.description,
    },
    hmo: {
      id: enrollment.plan.hmo.id,
      name: enrollment.plan.hmo.name,
    },
  };
};

/** 2. Record Diagnosis for an Appointment */
export const createDiagnosisService = async (appointmentId, diagnosisText) => {
  const appointment = await prisma.appointment.findUnique({
    where: { id: appointmentId },
  });

  if (!appointment) {
    throw new AppError("Appointment not found", 404);
  }

  const existing = await prisma.diagnosis.findUnique({
    where: { appointmentId },
  });

  if (existing) {
    throw new AppError(
      "Diagnosis has already been recorded for this appointment",
      409,
    );
  }

  return await prisma.diagnosis.create({
    data: {
      uuid: uuidv4(),
      appointmentId,
      diagnosis: diagnosisText,
    },
  });
};

/**
 * 3. Issue Prescription with Secondary Doctor Verification
 */
export const createPrescriptionService = async (
  appointmentId,
  prescriptionData,
  doctorUserId,
) => {
  const { medication, dosage, frequency, duration, confirmPassword } =
    prescriptionData;

  // Secondary verification: Re-authenticate doctor's credentials
  const doctor = await prisma.user.findUnique({
    where: { id: doctorUserId },
  });

  if (!doctor) {
    throw new AppError("Doctor account not found", 404);
  }

  const isPasswordValid = await bcrypt.compare(
    confirmPassword,
    doctor.password,
  );
  if (!isPasswordValid) {
    throw new AppError(
      "Secondary authorization failed: Invalid doctor credentials. Prescription rejected.",
      401,
    );
  }

  const appointment = await prisma.appointment.findUnique({
    where: { id: appointmentId },
  });

  if (!appointment) {
    throw new AppError("Appointment not found", 404);
  }

  const existing = await prisma.prescription.findUnique({
    where: { appointmentId },
  });

  if (existing) {
    throw new AppError(
      "Prescription has already been issued for this appointment",
      409,
    );
  }

  return await prisma.prescription.create({
    data: {
      uuid: uuidv4(),
      appointmentId,
      medication,
      dosage,
      frequency,
      duration,
      securityVerified: true,
      confirmedAt: new Date(),
    },
  });
};

/**
 * 4. Get Clinical Summary for an Appointment
 */
export const getAppointmentClinicalSummaryService = async (appointmentId) => {
  const appointment = await prisma.appointment.findUnique({
    where: { id: appointmentId },
    include: {
      user: {
        select: { id: true, firstName: true, lastName: true, email: true },
      },
      diagnosis: true,
      prescription: true,
    },
  });

  if (!appointment) {
    throw new AppError("Appointment not found", 404);
  }

  return appointment;
};
