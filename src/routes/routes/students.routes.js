import { Router } from "express";
import { getStudents, createStudent } from "../../controllers/students.controllers.js";

const router = Router();

// Define student-related routes here
router.get("/", getStudents);
router.post("/", createStudent);

export default router;