import express from "express";
import { createOrganizationController } from "../controllers/org.controller.js";
import { checkAuth } from "../middleware/auth.middleware.js";

export const orgRoutes = express.Router();

orgRoutes.post("/create", checkAuth, createOrganizationController);
