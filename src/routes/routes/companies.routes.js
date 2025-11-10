import { Router } from "express";
import { createCompany, getCompanies } from "../../controllers/companies.controllers.js";
const router = Router();

// Define company-related routes here
router.get("/", getCompanies);
router.post("/", createCompany);

export default router;