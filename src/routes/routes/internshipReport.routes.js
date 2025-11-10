import { Router } from "express";
import {
  createInternshipReport,
  getInternshipReports,
  getInternshipReportById,
} from "../../controllers/internshipReports.controllers.js";
import { authMiddleware } from "../../middlewares/authenticate.middleware.js";
const router = Router();
// Define internship report-related routes here
router.get("/", authMiddleware, getInternshipReports);
router.get("/:id", authMiddleware, getInternshipReportById);
router.post("/", authMiddleware, createInternshipReport);

export default router;
