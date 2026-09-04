import pino from "pino";

const isDevelopment = process.env.NODE_ENV !== "production";

const redactOptions = {
  paths: [
    "password",
    "confirmPassword",
    "token",
    "verificationToken",
    "resetToken",
    "req.headers.authorization",
    "req.headers.cookie",
    "req.headers['set-cookie']",
    "res.headers['set-cookie']",
    "body.password",
    "body.confirmPassword",
    "body.token",
    "*.password",
    "*.confirmPassword",
    "*.token",
    "*.resetToken",
    "*.verificationToken",
  ],
  censor: "[REDACTED]",
};

export const logger = pino(
  isDevelopment
    ? {
        level: process.env.LOG_LEVEL || "debug",
        redact: redactOptions,
        transport: {
          target: "pino-pretty",
          options: {
            colorize: true,
            translateTime: "SYS:standard",
            ignore: "pid,hostname",
          },
        },
      }
    : {
        level: process.env.LOG_LEVEL || "info",
        redact: redactOptions,
        timestamp: pino.stdTimeFunctions.isoTime,
      }
);
