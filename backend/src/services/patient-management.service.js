import { v4 as uuidv4 } from "uuid";
import prisma from "../../lib/prisma.js";
import { AppError } from "../utils/AppError.js";
import { sendPatientOnboardingEmail } from "../../email/email.js";

/**
 * Onboard a patient at a hospital
 */
export const onboardPatientService = async ({ hospitalId, data }) => {
  const { firstName, lastName, email, phone, dateOfBirth, gender } = data;
  const normalizedEmail = email.toLowerCase().trim();

  // Verify hospital organization
  const hospital = await prisma.organization.findUnique({
    where: { id: hospitalId },
  });

  if (!hospital) {
    throw new AppError("Hospital not found", 404);
  }

  // 1. Find or create global Patient profile
  let patient = await prisma.patient.findUnique({
    where: { email: normalizedEmail },
  });

  if (!patient) {
    // Also check if a registered user with this email exists to link
    const existingUser = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    patient = await prisma.patient.create({
      data: {
        uuid: uuidv4(),
        firstName,
        lastName,
        email: normalizedEmail,
        phone: phone || null,
        dateOfBirth: dateOfBirth || null,
        gender: gender || null,
        userId: existingUser ? existingUser.id : null,
      },
    });
  }

  // 2. Check if already registered at this hospital
  const existingHospitalPatient = await prisma.hospitalPatient.findUnique({
    where: {
      hospitalId_patientId: {
        hospitalId,
        patientId: patient.id,
      },
    },
  });

  if (existingHospitalPatient) {
    throw new AppError(
      `Patient is already registered at ${hospital.name} with hospital number: ${existingHospitalPatient.hospitalNumber}`,
      409
    );
  }

  // 3. Generate hospital-specific number (e.g. HOS-0001) if not provided
  let hospitalNumber = data.hospitalNumber?.trim();
  if (!hospitalNumber) {
    const count = await prisma.hospitalPatient.count({
      where: { hospitalId },
    });
    hospitalNumber = `HOS-${String(count + 1).padStart(4, "0")}`;
  } else {
    // Verify uniqueness of the custom number within this hospital
    const duplicateNumber = await prisma.hospitalPatient.findUnique({
      where: {
        hospitalId_hospitalNumber: {
          hospitalId,
          hospitalNumber,
        },
      },
    });

    if (duplicateNumber) {
      throw new AppError(`Hospital number ${hospitalNumber} is already assigned at this hospital`, 409);
    }
  }

  // 4. Create hospital-patient link
  const hospitalPatient = await prisma.hospitalPatient.create({
    data: {
      uuid: uuidv4(),
      hospitalId,
      patientId: patient.id,
      hospitalNumber,
    },
    include: {
      patient: true,
      hospital: {
        select: { id: true, name: true },
      },
    },
  });

  // 5. Send onboarding activation email
  const baseUrl = process.env.FRONTEND_URL || "http://localhost:3000";
  const activationUrl = `${baseUrl}/activate-patient?email=${encodeURIComponent(normalizedEmail)}`;
  await sendPatientOnboardingEmail(
    normalizedEmail,
    `${patient.firstName} ${patient.lastName}`,
    hospital.name,
    hospitalNumber,
    activationUrl
  );

  return {
    patientId: patient.id,
    patientUuid: patient.uuid,
    fullName: `${patient.firstName} ${patient.lastName}`,
    email: patient.email,
    hospitalNumber: hospitalPatient.hospitalNumber,
    hospital: hospitalPatient.hospital.name,
    createdAt: hospitalPatient.createdAt,
  };
};

/**
 * List patients registered at a specific hospital
 */
export const listHospitalPatientsService = async ({ hospitalId, search }) => {
  const where = {
    hospitalId,
    ...(search
      ? {
          OR: [
            { hospitalNumber: { contains: search, mode: "insensitive" } },
            {
              patient: {
                OR: [
                  { firstName: { contains: search, mode: "insensitive" } },
                  { lastName: { contains: search, mode: "insensitive" } },
                  { email: { contains: search, mode: "insensitive" } },
                ],
              },
            },
          ],
        }
      : {}),
  };

  return await prisma.hospitalPatient.findMany({
    where,
    include: {
      patient: {
        select: {
          id: true,
          uuid: true,
          firstName: true,
          lastName: true,
          email: true,
          phone: true,
          gender: true,
          dateOfBirth: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
};
