import { v4 as uuidv4 } from "uuid";
import prisma from "../../lib/prisma.js";
import { AppError } from "../utils/AppError.js";
import { sendPartnershipRequestEmail } from "../../email/email.js";

/**
 * 1. Create HMO Plan
 */
export const createHmoPlanService = async (hmoId, { name, description }) => {
  const hmo = await prisma.organization.findUnique({
    where: { id: hmoId },
  });

  if (!hmo || hmo.type !== "HMO") {
    throw new AppError("Organization is not an HMO", 400);
  }

  return await prisma.hMOPlan.create({
    data: {
      uuid: uuidv4(),
      hmoId,
      name,
      description: description || null,
      isActive: true,
    },
  });
};

/**
 * List HMO Plans
 */
export const listHmoPlansService = async (hmoId) => {
  return await prisma.hMOPlan.findMany({
    where: { hmoId },
    orderBy: { createdAt: "desc" },
  });
};

/**
 * 2. Request Employer-HMO Partnership
 */
export const requestEmployerPartnershipService = async (hmoId, employerId) => {
  if (hmoId === employerId) {
    throw new AppError(
      "Cannot create a partnership with the same organization",
      400,
    );
  }

  const [hmo, employer] = await Promise.all([
    prisma.organization.findUnique({ where: { id: hmoId } }),
    prisma.organization.findUnique({ where: { id: employerId } }),
  ]);

  if (!hmo || hmo.type !== "HMO") {
    throw new AppError("Requesting organization must be an HMO", 400);
  }

  if (!employer || employer.type !== "EMPLOYER") {
    throw new AppError("Target organization must be an EMPLOYER", 400);
  }

  const existing = await prisma.employerHMO.findUnique({
    where: {
      employerId_hmoId: {
        employerId,
        hmoId,
      },
    },
  });

  if (existing) {
    if (existing.status === "ACTIVE") {
      throw new AppError(
        "An active partnership already exists between these organizations",
        409,
      );
    }
    if (existing.status === "PENDING") {
      throw new AppError(
        "A partnership request is already pending review",
        409,
      );
    }
    // If REJECTED, allow re-requesting
    return await prisma.employerHMO.update({
      where: { id: existing.id },
      data: { status: "PENDING" },
    });
  }

  const partnership = await prisma.employerHMO.create({
    data: {
      uuid: uuidv4(),
      employerId,
      hmoId,
      status: "PENDING",
    },
    include: {
      employer: true,
      hmo: true,
    },
  });

  // Notify employer via email
  if (employer.email) {
    const baseUrl = process.env.FRONTEND_URL || "http://localhost:3000";
    const responseUrl = `${baseUrl}/dashboard/partnerships/${partnership.id}`;
    await sendPartnershipRequestEmail(
      employer.email,
      hmo.name,
      employer.name,
      "Corporate Healthcare",
      responseUrl,
    );
  }

  return partnership;
};

/**
 * Employer responds to partnership request (ACCEPT / REJECT)
 */
export const respondEmployerPartnershipService = async (
  employerId,
  partnershipId,
  status,
) => {
  const partnership = await prisma.employerHMO.findFirst({
    where: {
      id: partnershipId,
      employerId,
      status: "PENDING",
    },
    include: {
      hmo: true,
      employer: true,
    },
  });

  if (!partnership) {
    throw new AppError(
      "Pending partnership request not found for this employer",
      404,
    );
  }

  return await prisma.employerHMO.update({
    where: { id: partnership.id },
    data: { status },
  });
};

/**
 * List Employer-HMO partnerships
 */
export const listPartnershipsService = async (orgId, orgType) => {
  const whereClause =
    orgType === "HMO" ? { hmoId: orgId } : { employerId: orgId };

  return await prisma.employerHMO.findMany({
    where: whereClause,
    include: {
      employer: {
        select: { id: true, name: true, email: true, phone: true },
      },
      hmo: {
        select: { id: true, name: true, email: true, phone: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });
};

/**
 * 3. Connect Hospital/Provider to HMO Provider Network
 */
export const connectProviderService = async (hmoId, providerId) => {
  const [hmo, provider] = await Promise.all([
    prisma.organization.findUnique({ where: { id: hmoId } }),
    prisma.organization.findUnique({ where: { id: providerId } }),
  ]);

  if (!hmo || hmo.type !== "HMO") {
    throw new AppError("Requesting organization must be an HMO", 400);
  }

  if (!provider || provider.type !== "HOSPITAL") {
    throw new AppError("Target provider organization must be a HOSPITAL", 400);
  }

  const existing = await prisma.hMOProvider.findUnique({
    where: {
      hmoId_providerId: {
        hmoId,
        providerId,
      },
    },
  });

  if (existing) {
    if (existing.status === "ACTIVE") {
      throw new AppError("Hospital is already active in this HMO network", 409);
    }
    return await prisma.hMOProvider.update({
      where: { id: existing.id },
      data: { status: "ACTIVE" },
    });
  }

  return await prisma.hMOProvider.create({
    data: {
      uuid: uuidv4(),
      hmoId,
      providerId,
      status: "ACTIVE",
    },
    include: {
      provider: {
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          city: true,
          state: true,
        },
      },
    },
  });
};

/**
 * List HMO Providers in network
 */
export const listHmoProvidersService = async (hmoId) => {
  return await prisma.hMOProvider.findMany({
    where: { hmoId },
    include: {
      provider: {
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          address: true,
          city: true,
          state: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
};

/**
 * 4. Enroll Patient in HMO Plan under Employer Partnership
 */
export const enrollPatientService = async (
  hmoId,
  { patientId, employerHmoId, planId, hmoNumber },
) => {
  // Validate active partnership
  const partnership = await prisma.employerHMO.findUnique({
    where: { id: employerHmoId },
    include: { employer: true },
  });

  if (!partnership || partnership.hmoId !== hmoId) {
    throw new AppError("Employer partnership does not belong to this HMO", 400);
  }

  if (partnership.status !== "ACTIVE") {
    throw new AppError(
      "Cannot enroll under an inactive or pending employer partnership",
      400,
    );
  }

  // Validate plan belongs to this HMO and is active
  const plan = await prisma.hMOPlan.findUnique({
    where: { id: planId },
  });

  if (!plan || plan.hmoId !== hmoId) {
    throw new AppError("Plan does not belong to this HMO", 400);
  }

  if (!plan.isActive) {
    throw new AppError("Selected HMO plan is currently inactive", 400);
  }

  // Validate patient
  const patient = await prisma.patient.findUnique({
    where: { id: patientId },
  });

  if (!patient) {
    throw new AppError("Patient profile not found", 404);
  }

  // Generate unique hmoNumber if not supplied
  const generatedHmoNumber =
    hmoNumber || `HMO-${hmoId}-${Math.floor(100000 + Math.random() * 900000)}`;

  // Verify hmoNumber uniqueness
  const existingHmoNumber = await prisma.hMOEnrollment.findUnique({
    where: { hmoNumber: generatedHmoNumber },
  });

  if (existingHmoNumber) {
    throw new AppError("An enrollee with this HMO number already exists", 409);
  }

  return await prisma.hMOEnrollment.create({
    data: {
      uuid: uuidv4(),
      patientId,
      employerHmoId,
      planId,
      hmoNumber: generatedHmoNumber,
      status: "ACTIVE",
    },
    include: {
      patient: {
        select: { id: true, firstName: true, lastName: true, email: true },
      },
      plan: {
        select: { id: true, name: true },
      },
      employerHmo: {
        include: {
          employer: {
            select: { id: true, name: true },
          },
        },
      },
    },
  });
};

/**
 * List HMO Enrollments
 */
export const listHmoEnrollmentsService = async (hmoId, { search }) => {
  const where = {
    plan: { hmoId },
    ...(search
      ? {
          OR: [
            { hmoNumber: { contains: search, mode: "insensitive" } },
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

  return await prisma.hMOEnrollment.findMany({
    where,
    include: {
      patient: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          phone: true,
        },
      },
      plan: {
        select: { id: true, name: true },
      },
      employerHmo: {
        include: {
          employer: { select: { id: true, name: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
};
