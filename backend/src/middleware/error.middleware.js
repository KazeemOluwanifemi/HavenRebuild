import { ZodError } from "zod";
import { AppError } from "../utils/AppError.js";

export const errorHandler = (error, req, res, next) => {
    console.error("Error encountered:", error);

    if (error instanceof AppError) {
        return res.status(error.statusCode).json({
            success: false,
            message: error.message,
            ...(error.details ? { errors: error.details } : {})
        });
    }

    if (error instanceof ZodError) {
        return res.status(422).json({
            success: false,
            message: error.issues.map((e) => e.message),
        });
    }

    return res.status(500).json({
        success: false,
        message: "Internal server error",
    });
};