import "dotenv/config";
import crypto from "crypto"
import express from "express";
import cookieParser from "cookie-parser";
import { authRoutes } from "./routes/auth.route.js";
import { errorHandler } from "./middleware/error.middleware.js";
import { orgRoutes } from "./routes/org.route.js";
import { patientRoutes } from "./routes/patient_route.js"


const app = express();
app.use(express.json());
app.use(cookieParser());

app.get("/health", (_req, res) => {
  res.json({ status: "backend running" });
});

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/organization", orgRoutes);
app.use("/api/v1/patient", patientRoutes)

app.use(errorHandler);

const PORT = process.env.PORT || "8030";

app.listen(PORT, () => {
  console.log(`server running on http://localhost:${PORT}`);
});
