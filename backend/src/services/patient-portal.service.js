import prisma from "../../lib/prisma.js";
import { AppError } from "../utils/AppError.js";

/**
 * Get authenticated patient's profile, hospital registrations, and HMO coverages
 */
export const getPatientProfileService = async (userId) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      uuid: true,
      firstName: true,
      lastName: true,
      email: true,
      accountType: true,
      isEmailVerified: true,
    },
  });

  if (!user) {
    throw new AppError("User not found", 404);
  }

  // Find linked patient profile by userId or email
  let patient = await prisma.patient.findFirst({
    where: {
      OR: [{ userId }, { email: user.email }],
    },
    include: {
      hospitalPatients: {
        include: {
          hospital: {
            select: {
              id: true,
              uuid: true,
              name: true,
              phone: true,
              email: true,
              address: true,
              city: true,
              state: true,
            },
          },
        },
      },
      enrollments: {
        where: { status: "ACTIVE" },
        include: {
          plan: {
            include: {
              hmo: {
                select: { id: true, name: true, email: true, phone: true },
              },
            },
          },
          employerHmo: {
            include: {
              employer: {
                select: { id: true, name: true },
              },
            },
          },
        },
      },
    },
  });

  return {
    user,
    patientProfile: patient || null,
  };
};

/**
 * Get prescription history for the authenticated patient
 */
export const getPatientPrescriptionsService = async (userId) => {
  // Find all appointments belonging to this user that have prescriptions
  const appointments = await prisma.appointment.findMany({
    where: {
      userId,
      prescription: {
        isNot: null,
      },
    },
    include: {
      prescription: true,
      diagnosis: true,
    },
    orderBy: { scheduledAt: "desc" },
  });

  return appointments.map((appt) => ({
    appointmentId: appt.id,
    scheduledAt: appt.scheduledAt,
    hospitalId: appt.hospitalId,
    service: appt.service,
    diagnosis: appt.diagnosis?.diagnosis || null,
    prescription: appt.prescription,
  }));
};
