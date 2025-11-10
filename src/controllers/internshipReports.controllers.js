// src/controllers/internshipReports.controller.js
import mongoose from "mongoose";
import { internshipReportModel } from "../schemas/internshipReport.model.js";
import { studentModel } from "../schemas/students.model.js";
import { companyModel } from "../schemas/companies.model.js";

const isId = (id) => mongoose.isValidObjectId(id);

/**
 * GET /app/v1/internship-reports
 * Filtros opcionales:
 *   ?studentId=<id>&companyId=<id>&q=<texto>&page=1&limit=10
 * Reglas de acceso:
 *   - student: solo ve sus propios reportes (por token)
 *   - company: solo ve reportes de su empresa (por token)
 *   - admin: ve todos (puede combinar filtros)
 */
export const getInternshipReports = async (req, res) => {
  try {
    const {
      role,
      studentId: tokenStudentId,
      companyId: tokenCompanyId,
    } = req.user ?? {};
    const { studentId, companyId, q, page = 1, limit = 10 } = req.query;

    // --- Ownership filter (seguridad) ---
    const ownership = {};
    if (role === "student") {
      if (!tokenStudentId)
        return res.status(403).json({ message: "Acceso denegado" });
      ownership.studentId = tokenStudentId;
    } else if (role === "company") {
      if (!tokenCompanyId)
        return res.status(403).json({ message: "Acceso denegado" });
      ownership.companyId = tokenCompanyId;
    } // admin: sin restricciones

    // --- Query filter (parámetros opcionales) ---
    const filter = { ...ownership };

    if (studentId) {
      if (!isId(studentId))
        return res.status(400).json({ message: "studentId inválido" });
      filter.studentId = studentId;
    }

    if (companyId) {
      if (!isId(companyId))
        return res.status(400).json({ message: "companyId inválido" });
      filter.companyId = companyId;
    }

    if (q?.trim()) {
      const rx = new RegExp(q.trim(), "i");
      filter.$or = [{ title: rx }, { content: rx }];
    }

    // --- Paginación ---
    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(100, Math.max(1, Number(limit) || 10));
    const skip = (pageNum - 1) * limitNum;

    // --- Query principal ---
    const [items, total] = await Promise.all([
      internshipReportModel
        .find(filter)
        .populate("studentId", "name major") // trae lo justo
        .populate("companyId", "name industry")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      internshipReportModel.countDocuments(filter),
    ]);

    return res.status(200).json({
      items,
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum),
    });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Error interno" });
  }
};

/**
 * GET /app/v1/internship-reports/:id
 * Reglas de acceso:
 *   - student: solo puede ver su propio reporte
 *   - company: solo reportes de su empresa
 *   - admin: cualquier reporte
 */
export const getInternshipReportById = async (req, res) => {
  try {
    const {
      role,
      studentId: tokenStudentId,
      companyId: tokenCompanyId,
    } = req.user ?? {};
    const { id } = req.params;

    if (!isId(id)) return res.status(400).json({ message: "ID inválido" });

    const doc = await internshipReportModel
      .findById(id)
      .populate("studentId", "name major")
      .populate("companyId", "name industry");

    if (!doc) return res.status(404).json({ message: "Reporte no encontrado" });

    // --- Autorización por ownership ---
    if (role === "student") {
      if (
        !tokenStudentId ||
        String(doc.studentId?._id) !== String(tokenStudentId)
      ) {
        return res
          .status(403)
          .json({ message: "No tienes permiso para ver este reporte" });
      }
    } else if (role === "company") {
      if (
        !tokenCompanyId ||
        String(doc.companyId?._id) !== String(tokenCompanyId)
      ) {
        return res
          .status(403)
          .json({ message: "No tienes permiso para ver este reporte" });
      }
    }
    // admin: acceso total

    return res.status(200).json(doc);
  } catch (err) {
    return res.status(500).json({ message: err.message || "Error interno" });
  }
};



export const createInternshipReport = async (req, res) => {
  try {
    const {
      role,
      studentId: tokenStudentId,
      companyId: tokenCompanyId,
    } = req.user ?? {};
    let { title, content, studentId, companyId } = req.body;

    // --- Validación de payload ---
    if (!title?.trim() || !content?.trim() || !studentId || !companyId) {
      return res
        .status(400)
        .json({
          message: "title, content, studentId y companyId son obligatorios",
        });
    }
    if (!isId(studentId))
      return res.status(400).json({ message: "studentId inválido" });
    if (!isId(companyId))
      return res.status(400).json({ message: "companyId inválido" });
    title = title.trim();
    content = content.trim();

    // --- Reglas de acceso por rol ---
    if (role === "student") {
      if (!tokenStudentId || String(studentId) !== String(tokenStudentId)) {
        return res
          .status(403)
          .json({ message: "No puedes crear reportes para otro estudiante" });
      }
    } else if (role === "company") {
      if (!tokenCompanyId || String(companyId) !== String(tokenCompanyId)) {
        return res
          .status(403)
          .json({ message: "No puedes crear reportes para otra empresa" });
      }
    }
    // admin: sin restricción

    // --- Verificación de claves foráneas (existen en DB) ---
    const [studentExists, companyExists] = await Promise.all([
      studentModel.exists({ _id: studentId }),
      companyModel.exists({ _id: companyId }),
    ]);
    if (!studentExists)
      return res.status(404).json({ message: "Estudiante no encontrado" });
    if (!companyExists)
      return res.status(404).json({ message: "Empresa no encontrada" });

    // --- Creación ---
    const doc = await internshipReportModel.create({
      title,
      content,
      studentId,
      companyId,
    });

    // --- Respuesta populada ---
    const populated = await doc.populate([
      { path: "studentId", select: "name major" },
      { path: "companyId", select: "name industry" },
    ]);

    return res.status(201).json(populated);
  } catch (err) {
    return res.status(500).json({ message: err.message || "Error interno" });
  }
};
