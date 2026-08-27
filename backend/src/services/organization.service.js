import prisma from "../../lib/prisma.js";
import { Prisma } from "../generated/prisma/client.ts";
import { AppError } from "./../utils/AppError.js";
import { v4 as uuidv4 } from "uuid";
const sanitizedInput = (organization) => {
  const { name, email, phone, address, city, state, ...sanitized } =
    organization;
  return sanitizedInput;
};
export const createOrganizationService = async (
  userId,
  { name, email, phone, address, city, state, orgType },
) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new AppError("unauthorized", 401);

  const newOrg = await prisma.organization.create({
    data: {
      uuid: uuidv4(),
      name,
      email,
      phone,
      address,
      city,
      state,
      type: orgType,
      organizationMembers: {
        create: {
          uuid: uuidv4(),
          userId,
          role: "ORG_ADMIN",
          status: "ACTIVE",
        },
      },
    },
    include: {
      organizationMembers: true,
    },
  });
  return newOrg;
};
