import { Router } from "express";
import { authMiddleware } from "../../middlewares/authenticate.middleware.js";
import {
  createApplication,
  getApplications,
} from "../../controllers/applications.controller.js";

const router = Router();

// POST: aplicar a una vacante (solo student)
router.post("/", authMiddleware, createApplication);

// GET: listar aplicaciones (según rol)
router.get("/", authMiddleware, getApplications);

export default router;
