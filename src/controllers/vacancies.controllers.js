import mongoose from "mongoose";
import { vacanciesModel } from "../schemas/vacancies.model.js";

// GET /app/v1/vacancies?companyId=...&q=dev&page=1&limit=10
export const listVacancies = async (req, res, next) => {
  const { companyId, q, page = 1, limit = 10 } = req.query;
  const filter = {};
  if (companyId) filter.companyId = companyId;
  if (q)
    filter.$or = [
      { position: new RegExp(q, "i") },
      { department: new RegExp(q, "i") },
      { location: new RegExp(q, "i") },
    ];
  const skip = (Number(page) - 1) * Number(limit);
  const [items, total] = await Promise.all([
    vacanciesModel
      .find(filter)
      .populate("companyId")
      .skip(skip)
      .limit(Number(limit)),
    vacanciesModel.countDocuments(filter),
  ]);
  res.json({
    items,
    total,
    page: Number(page),
    pages: Math.ceil(total / Number(limit)),
  });
};
export const createVacancy = async (req, res) => {
  try {
    const { role, companyId: tokenCompanyId } = req.user ?? {};
    if (!["company","admin"].includes(role)) {
      return res.status(403).json({ message: "Solo empresas o admin pueden crear vacantes" });
    }

    const { position, department, location, salary } = req.body;

    if (!position || !department || !location || salary == null) {
      return res.status(400).json({ message: "Faltan campos requeridos" });
    }

    // companyId se toma del token si es company; admin puede enviarlo.
    const companyId =
      role === "company" ? tokenCompanyId : (req.body.companyId || tokenCompanyId);

    if (!companyId || !mongoose.isValidObjectId(companyId)) {
      return res.status(400).json({ message: "companyId inválido" });
    }

    const doc = await vacanciesModel.create({
      position, department, location, salary, companyId
    });

    const populated = await doc.populate({ path: "companyId", select: "name industry" });
    return res.status(201).json(populated);
  } catch (err) {
    return res.status(500).json({ message: err.message || "Error interno" });
  }
};

export const getMyVacancies = async (req, res) => {
  try {
    const { role, companyId: tokenCompanyId } = req.user ?? {};
    if (role !== "company" || !tokenCompanyId) {
      return res.status(403).json({ message: "Acceso denegado" });
    }
    const list = await vacanciesModel
      .find({ companyId: tokenCompanyId })
      .sort({ createdAt: -1 });
    res.json(list);
  } catch (err) {
    res.status(500).json({ message: err.message || "Error interno" });
  }
};
