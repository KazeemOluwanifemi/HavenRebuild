import { v4 as uuidv4 } from "uuid";
import bcrypt from "bcrypt";
import prisma from "../../lib/prisma.js";
import { AppError } from "../utils/AppError.js";
import { sendPatientOnboardingEmail } from "../../email/email.js";
import { generateCookies } from "../utils/cookies.js";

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

  let parsedDob = null;
  if (dateOfBirth) {
    const d = new Date(dateOfBirth);
    if (!isNaN(d.getTime())) {
      parsedDob = d;
    }
  }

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
        dateOfBirth: parsedDob,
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
      409,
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
      throw new AppError(
        `Hospital number ${hospitalNumber} is already assigned at this hospital`,
        409,
      );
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
  try {
    const baseUrl = process.env.FRONTEND_URL || "http://localhost:3000";
    const activationUrl = `${baseUrl}/activate-patient?email=${encodeURIComponent(normalizedEmail)}`;
    await sendPatientOnboardingEmail(
      normalizedEmail,
      `${patient.firstName} ${patient.lastName}`,
      hospital.name,
      hospitalNumber,
      activationUrl,
    );
  } catch (emailErr) {
    console.error("[Patient Onboard] Email dispatch error:", emailErr);
  }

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

/**
 * Verify patient registration for portal activation preview
 */
export const verifyPatientActivationService = async (email) => {
  if (!email) {
    throw new AppError("Email is required for verification", 400);
  }

  const normalizedEmail = email.toLowerCase().trim();

  const patient = await prisma.patient.findUnique({
    where: { email: normalizedEmail },
    include: {
      hospitalPatients: {
        include: {
          hospital: {
            select: { id: true, name: true, city: true, state: true },
          },
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!patient) {
    throw new AppError(
      "No patient registration found for this email address.",
      404,
    );
  }

  const existingUser = await prisma.user.findUnique({
    where: { email: normalizedEmail },
  });

  const primaryHospital = patient.hospitalPatients[0];

  return {
    email: patient.email,
    firstName: patient.firstName,
    lastName: patient.lastName,
    phone: patient.phone,
    hospitalName: primaryHospital?.hospital?.name || "Healthcare Facility",
    hospitalNumber: primaryHospital?.hospitalNumber || "Pending Assignment",
    hospitalCity: primaryHospital?.hospital?.city,
    hospitalState: primaryHospital?.hospital?.state,
    hasAccount: !!existingUser,
  };
};

/**
 * Activate patient portal account and set password
 */
export const activatePatientAccountService = async (
  { email, password },
  res,
) => {
  if (!email || !password) {
    throw new AppError("Email and password are required", 400);
  }

  const normalizedEmail = email.toLowerCase().trim();

  const patient = await prisma.patient.findUnique({
    where: { email: normalizedEmail },
    include: {
      hospitalPatients: {
        include: {
          hospital: {
            select: { id: true, name: true },
          },
        },
      },
    },
  });

  if (!patient) {
    throw new AppError("No patient record found for this email.", 404);
  }

  const passwordHash = await bcrypt.hash(password, 12);

  // Find or create User
  let user = await prisma.user.findUnique({
    where: { email: normalizedEmail },
  });

  if (user) {
    user = await prisma.user.update({
      where: { id: user.id },
      data: {
        password: passwordHash,
        isEmailVerified: true,
        isActive: true,
      },
    });
  } else {
    user = await prisma.user.create({
      data: {
        uuid: uuidv4(),
        firstName: patient.firstName,
        lastName: patient.lastName,
        email: normalizedEmail,
        password: passwordHash,
        accountType: "PATIENT",
        isEmailVerified: true,
        isActive: true,
      },
    });
  }

  // Link user ID to patient record
  await prisma.patient.update({
    where: { id: patient.id },
    data: { userId: user.id },
  });

  // Generate session cookie & JWT token
  let token = null;
  if (res) {
    token = generateCookies(user.id, res);
  }

  const { password: _, verificationToken, resetToken, ...sanitizedUser } = user;

  return {
    user: sanitizedUser,
    token,
    patient: {
      id: patient.id,
      uuid: patient.uuid,
      firstName: patient.firstName,
      lastName: patient.lastName,
      email: patient.email,
      hospitalNumber: patient.hospitalPatients[0]?.hospitalNumber,
      hospitalName: patient.hospitalPatients[0]?.hospital?.name,
    },
  };
};
