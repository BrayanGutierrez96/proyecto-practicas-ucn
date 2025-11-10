import { Router } from "express";
import { login, logout,register } from "../../controllers/session.controllers.js";

const router = Router();

router.post("/login", login);
router.post("/logout", logout); // cliente borra token
router.post("/register", register);

export default router;
