import { Router } from "express";
import { authMiddleware } from "../../middlewares/authenticate.middleware.js";
import {
  createApplication,
  getApplications,
  getMyCompanies,
  acceptApplication,
  rejectApplication,
  reviewApplication
} from "../../controllers/applications.controller.js";

const router = Router();

router.post("/", authMiddleware, createApplication);
router.get("/", authMiddleware, getApplications);
router.get("/my-companies", authMiddleware, getMyCompanies);

router.patch("/:id/accept", authMiddleware, acceptApplication);
router.patch("/:id/reject", authMiddleware, rejectApplication);
router.patch("/:id/review", authMiddleware, reviewApplication);

export default router;
