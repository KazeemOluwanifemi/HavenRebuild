import "dotenv/config";
import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import { pinoHttp } from "pino-http";
import { logger } from "./config/logger.js";
import { authRoutes } from "./routes/auth.route.js";
import { errorHandler } from "./middleware/error.middleware.js";
import { orgRoutes } from "./routes/organization.route.js";
import { patientRoutes } from "./routes/patient.route.js";
import { patientManagementRoutes } from "./routes/patient-management.route.js";
import { hmoRoutes } from "./routes/hmo.route.js";
import { clinicalRoutes } from "./routes/clinical.route.js";

const app = express();

app.use(pinoHttp({ logger }));

app.use(
  cors({
    origin: [
      "http://localhost:3000",
      "http://127.0.0.1:3000",
      process.env.FRONTEND_URL,
    ].filter(Boolean),
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "x-organization-id"],
  }),
);

app.use(express.json());
app.use(cookieParser());

app.get("/health", (_req, res) => {
  res.json({ status: "backend running" });
});

// API Routes
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/organization", orgRoutes);
app.use("/api/v1/patient", patientRoutes);
app.use("/api/v1/hospital-patients", patientManagementRoutes);
app.use("/api/v1/hmo", hmoRoutes);
app.use("/api/v1/clinical", clinicalRoutes);

app.use(errorHandler);

const PORT = process.env.PORT || "8030";

app.listen(PORT, () => {
  console.log(`server running on http://localhost:${PORT}`);
});
