import { Router } from "express";
import { listVacancies,createVacancy } from "../../controllers/vacancies.controllers.js";
const router = Router();

// Define company-related routes here
router.get("/", listVacancies);
router.post("/", createVacancy);

export default router;