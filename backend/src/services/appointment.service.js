import prisma from "../../lib/prisma.js";
import { AppError } from "../utils/AppError.js";

export async function appointmentRequest({
  hospitalId,
  hmoId,
  scheduledAt,
  type,
  service,
  userId,
}) {
  try {
    const newRequestAppointment = await prisma.appointment.create({
      data: {
        hospitalId,
        hmoId,
        scheduledAt,
        type,
        service,
        userId,
      },
    });
    return newRequestAppointment;
  } catch (error) {
    console.log(error);
    throw new AppError("internal server error", 500);
  }
}

export async function appointmentReschedule({
  hospitalId,
  hmoId,
  scheduledAt,
  type,
  service,
  userId,
}) {
  try {
    const newCancelAppointment = await prisma.appointment.create({
      data: {
        hospitalId,
        hmoId,
        scheduledAt,
        type,
        service,
        userId,
      },
    });
    return newCancelAppointment;
  } catch (error) {
    console.log(error);
    throw new AppError("internal server error", 500);
  }
}
export async function appointmentCancel(
    {
        hospitalId,
        hmoId,
        scheduledAt,
        type,
        service,
        userId
    }
) {
    try {
        const newCancelAppointment = await prisma.appointment.create({
            data: {
                hospitalId,
                hmoId,
                scheduledAt,
                type,
                service,
                userId
            }
        })
        return newCancelAppointment
    } catch(error) {
        console.log(error)
        throw new AppError("internal server error", 500)
    }
}