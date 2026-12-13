import "dotenv/config";
import cors from "cors";
import express from "express";
import cookieParser from "cookie-parser";
import { authRoutes } from "./routes/auth.route.js";
import { errorHandler } from "./middleware/error.middleware.js";
import { orgRoutes } from "./routes/organization.route.js";
import { patientRoutes } from "./routes/patient.route.js";
import { patientManagementRoutes } from "./routes/patient-management.route.js";
import { hmoRoutes } from "./routes/hmo.route.js";
import { clinicalRoutes } from "./routes/clinical.route.js";

const app = express();
app.use(express.json());
app.use(cookieParser());

app.use(
  cors({
    origin: (origin, callback) => {
      const isLocalhost =
        !origin || /^https?:\/\/localhost(?::\d+)?$/.test(origin);
      const isBoltPreview = origin?.endsWith(
        ".local-credentialless.webcontainer-api.io",
      );
      const isPublishedBoltApp =
        origin === "https://haven-healthcare-pla-wgoa.bolt.host";
      callback(null, isLocalhost || isBoltPreview || isPublishedBoltApp);
    },
    credentials: true,
  }),
);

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
