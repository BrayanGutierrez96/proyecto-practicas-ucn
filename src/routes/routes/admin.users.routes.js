import { Router } from "express";
import { authMiddleware } from "../../middlewares/authenticate.middleware.js";
import { requireAdmin } from "../../middlewares/requireAdmin.js";
import {
  adminListUsers, adminCreateUser, adminUpdateUser, adminDeleteUser,
  adminListStudents, adminCreateStudent, adminDeleteStudent,
  adminListCompanies, adminCreateCompany, adminDeleteCompany,
  adminListVacancies, adminCreateVacancy, adminDeleteVacancy,
  adminListReports, adminDeleteReport,
  adminListApplications, adminUpdateApplicationStatus
} from "../../controllers/admin.controller.js";

const router = Router();
router.use(authMiddleware, requireAdmin);

// USERS
router.get("/users", adminListUsers);
router.post("/users", adminCreateUser);
router.patch("/users/:id", adminUpdateUser);
router.delete("/users/:id", adminDeleteUser);

// STUDENTS
router.get("/students", adminListStudents);
router.post("/students", adminCreateStudent);
router.delete("/students/:id", adminDeleteStudent);

// COMPANIES
router.get("/companies", adminListCompanies);
router.post("/companies", adminCreateCompany);
router.delete("/companies/:id", adminDeleteCompany);

// VACANCIES
router.get("/vacancies", adminListVacancies);
router.post("/vacancies", adminCreateVacancy);
router.delete("/vacancies/:id", adminDeleteVacancy);

// REPORTS
router.get("/reports", adminListReports);
router.delete("/reports/:id", adminDeleteReport);

// APPLICATIONS
router.get("/applications", adminListApplications);
router.patch("/applications/:id/status", adminUpdateApplicationStatus);

export default router;
