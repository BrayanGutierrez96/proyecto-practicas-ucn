import { Router } from "express";
import { listVacancies,createVacancy,getMyVacancies } from "../../controllers/vacancies.controllers.js";
import { authMiddleware } from "../../middlewares/authenticate.middleware.js";
const router = Router();

// Define company-related routes here
router.get("/", listVacancies);

router.post("/", authMiddleware, createVacancy);        // crea sin pedir companyId
router.get("/mine", authMiddleware, getMyVacancies);    // vacantes de la empresa autenticada
export default router;