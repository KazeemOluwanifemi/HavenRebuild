import { AppError } from "../utils/AppError.js";
import { appointmentSchema } from "../schema/appointment_schema.js";
import {
  appointmentRequest,
  appointmentCancel,
  appointmentReschedule,
} from "../services/appointment.service.js";
export const appointmentController = async (req, res, next) => {
  console.log("controller reached");
  try {
    const validData = appointmentSchema.safeParse(req.body);

    if (!validData.success) {
      throw new AppError("Invalid request made", 400);
    }

    if (validData.data["type"].toLowerCase() == "request") {
      console.log("payload is valid");
      const newAppointment = await appointmentRequest(validData.data);

      console.log("service function reached");
      res.status(201).json({
        success: true,
        message: "appointment request successful",
        data: newAppointment,
      });
    } else if (validData.data["type"].toLowerCase() == "cancel") {
      console.log("payload is valid");
      const newAppointment = await appointmentCancel(validData.data);

      console.log("service function reached");
      res.status(201).json({
        success: true,
        message: "appointment cancel request successful",
        data: newAppointment,
      });
    } else if (validData.data["type"].toLowerCase() == "reschedule") {
      console.log("payload is valid");
      const newAppointment = await appointmentReschedule(validData.data);

      console.log("service function reached");
      res.status(201).json({
        success: true,
        message: "appointment reschedule request successful",
        data: newAppointment,
      });
    }
  } catch (error) {
    next(error);
  }
};

export const appointmentRequestController = async (req, res, next) => {
  console.log("controller reached");
  try {
    const validData = appointmentSchema.safeParse(req.body);

    if (!validData.success) {
      throw new AppError("Invalid request made", 400);
    }

    console.log("request payload is valid");
    const newAppointmentRequest = await appointmentRequest(validData.data);

    console.log("service function reached");
    res.status(201).json({
      success: true,
      message: "appointment requested successfully",
      data: newAppointmentRequest,
    });
  } catch (error) {
    next(error);
  }
};

export const appointmentRescheduleController = async (req, res, next) => {
  console.log("controller reached");
  try {
    const validData = appointmentSchema.safeParse(req.body);

    if (!validData.success) {
      throw new AppError("Invalid request made", 400);
    }

    console.log("request payload is valid");
    const newAppointmentRequest = await appointmentRequest(validData.data);

    console.log("service function reached");
    res.status(201).json({
      success: true,
      message: "appointment requested successfully",
      data: newAppointmentRequest,
    });
  } catch (error) {
    next(error);
  }
};

export const appointmentCancelController = async (req, res, next) => {
  console.log("controller reached");
  try {
    const validData = appointmentSchema.safeParse(req.body);

    if (!validData.success) {
      throw new AppError("Invalid request made", 400);
    }

    console.log("cancel payload is valid");
    const newAppointmentCancel = await appointmentCancel(validData.data);
    console.log("cancel service function reached");

    res.status(201).json({
      success: true,
      data: newAppointmentCancel,
    });
  } catch (error) {
    next(error);
  }
};
