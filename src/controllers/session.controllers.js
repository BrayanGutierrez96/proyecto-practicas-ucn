import { User } from "../schemas/user.model.js";
import { generateToken } from "../utils/generateToken.js";
import { studentModel } from "../schemas/students.model.js";
import { companyModel } from "../schemas/companies.model.js";
import mongoose from "mongoose";

const isId = (id) => mongoose.isValidObjectId(id);

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password)
      return res
        .status(400)
        .json({ message: "email y password son requeridos" });

    const user = await User.findOne({ email });
    if (!user)
      return res.status(404).json({ message: "Usuario no encontrado" });

    const isMatch = await user.comparePassword(password);
    if (!isMatch)
      return res.status(401).json({ message: "Credenciales inválidas" });

    const token = generateToken(user);

    return res.status(200).json({
      message: "Login exitoso",
      token,
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
        studentId: user.studentId,
        companyId: user.companyId,
      },
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

export const logout = async (req, res) => {
  return res
    .status(200)
    .json({ message: "Logout exitoso (token invalidado en cliente)" });
};


/**
 * POST /api/v1/register
 * Body:
 *  - email (string, requerido)
 *  - password (string, requerido, min 6)
 *  - role: "student" | "company" | "admin" (opcional, default: "student")
 *  - studentId (opcional, requerido si role = "student")
 *  - companyId (opcional, requerido si role = "company")
 */
export const register = async (req, res) => {
  try {
    let { email, password, role = "student", studentId, companyId } = req.body;

    // Validaciones básicas
    if (!email || !password) {
      return res.status(400).json({ message: "email y password son requeridos" });
    }
    if (typeof email !== "string" || !email.includes("@")) {
      return res.status(400).json({ message: "email inválido" });
    }
    if (typeof password !== "string" || password.length < 6) {
      return res.status(400).json({ message: "password debe tener al menos 6 caracteres" });
    }
    if (!["student", "company", "admin"].includes(role)) {
      return res.status(400).json({ message: "role inválido" });
    }

    // Reglas por rol
    if (role === "student") {
      if (!studentId) return res.status(400).json({ message: "studentId es requerido para role=student" });
      if (!isId(studentId)) return res.status(400).json({ message: "studentId inválido" });
    }
    if (role === "company") {
      if (!companyId) return res.status(400).json({ message: "companyId es requerido para role=company" });
      if (!isId(companyId)) return res.status(400).json({ message: "companyId inválido" });
    }

    // Unicidad del email
    const exists = await User.exists({ email: email.toLowerCase() });
    if (exists) {
      return res.status(409).json({ message: "El email ya está registrado" });
    }

    // Verificar FK si aplica
    if (role === "student") {
      const studentExists = await studentModel.exists({ _id: studentId });
      if (!studentExists) return res.status(404).json({ message: "Estudiante no encontrado" });
    }
    if (role === "company") {
      const companyExists = await companyModel.exists({ _id: companyId });
      if (!companyExists) return res.status(404).json({ message: "Empresa no encontrada" });
    }

    // Crear usuario (hash via pre('save'))
    const user = await User.create({
      email: email.toLowerCase(),
      password,
      role,
      studentId: role === "student" ? studentId : null,
      companyId: role === "company" ? companyId : null
    });

    // Generar token y responder
    const token = generateToken(user);

    return res.status(201).json({
      message: "Usuario creado",
      token,
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
        studentId: user.studentId,
        companyId: user.companyId
      }
    });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Error interno" });
  }
};