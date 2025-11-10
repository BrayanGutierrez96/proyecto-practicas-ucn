import mongoose from "mongoose";
import { applicationModel } from "../schemas/application.model.js";
import { vacanciesModel } from "../schemas/vacancies.model.js";

const isId = (id) => mongoose.isValidObjectId(id);

const populateApp = [
  { path: "studentId", select: "name major" },
  {
    path: "vacancyId",
    populate: { path: "companyId", select: "name industry" },
  },
];
/**
 * POST /app/v1/applications
 * Body: { studentId, vacancyId }
 * Reglas:
 *  - Solo role "student"
 *  - studentId debe coincidir con el del token
 *  - La vacante debe existir
 *  - ÍNDICE ÚNICO evita duplicadas (studentId + vacancyId)
 */
export const createApplication = async (req, res) => {
  try {
    const { role, studentId: tokenStudentId } = req.user ?? {};
    if (role !== "student") {
      return res
        .status(403)
        .json({ message: "Solo estudiantes pueden postularse" });
    }

    const { studentId, vacancyId } = req.body || {};
    if (!studentId || !vacancyId) {
      return res
        .status(400)
        .json({ message: "studentId y vacancyId son requeridos" });
    }
    if (!isId(studentId) || !isId(vacancyId)) {
      return res.status(400).json({ message: "IDs inválidos" });
    }
    if (String(studentId) !== String(tokenStudentId)) {
      return res
        .status(403)
        .json({ message: "No puedes postular por otro estudiante" });
    }

    // Verificar que la vacante exista
    const vac = await vacanciesModel.findById(vacancyId).select("_id");
    if (!vac) return res.status(404).json({ message: "Vacante no encontrada" });

    // Crear aplicación
    const doc = await applicationModel.create({ studentId, vacancyId });
    const populated = await doc.populate([
      { path: "studentId", select: "name major" },
      {
        path: "vacancyId",
        populate: { path: "companyId", select: "name industry" },
      },
    ]);
    return res.status(201).json(populated);
  } catch (err) {
    // Duplicada por índice único
    if (err?.code === 11000) {
      return res.status(409).json({ message: "Ya aplicaste a esta vacante" });
    }
    return res.status(500).json({ message: err.message || "Error interno" });
  }
};

/**
 * GET /app/v1/applications?studentId=...&vacancyId=...&page=1&limit=10
 * Reglas:
 *  - student: fuerza filtro por su propio studentId
 *  - company: requiere vacancyId y valida que la vacante sea suya
 *  - admin: puede usar cualquier filtro
 */
export const getApplications = async (req, res) => {
  try {
    const {
      role,
      studentId: tokenStudentId,
      companyId: tokenCompanyId,
    } = req.user ?? {};
    const { studentId, vacancyId, page = 1, limit = 10 } = req.query;

    // Construir filtro según rol
    const filter = {};

    if (role === "student") {
      if (!tokenStudentId)
        return res.status(403).json({ message: "Acceso denegado" });
      filter.studentId = tokenStudentId;
      // (opcional) si manda vacancyId y es válido, lo aplicamos también
      if (vacancyId && isId(vacancyId)) filter.vacancyId = vacancyId;
    } else if (role === "company") {
      if (!tokenCompanyId)
        return res.status(403).json({ message: "Acceso denegado" });
      if (!vacancyId || !isId(vacancyId)) {
        return res
          .status(400)
          .json({ message: "vacancyId es requerido y debe ser válido" });
      }
      // Validar ownership de la vacante
      const vac = await vacanciesModel.findById(vacancyId).select("companyId");
      if (!vac)
        return res.status(404).json({ message: "Vacante no encontrada" });
      if (String(vac.companyId) !== String(tokenCompanyId)) {
        return res
          .status(403)
          .json({ message: "No puedes ver postulaciones de otra empresa" });
      }
      filter.vacancyId = vacancyId;
    } else if (role === "admin") {
      if (studentId) {
        if (!isId(studentId))
          return res.status(400).json({ message: "studentId inválido" });
        filter.studentId = studentId;
      }
      if (vacancyId) {
        if (!isId(vacancyId))
          return res.status(400).json({ message: "vacancyId inválido" });
        filter.vacancyId = vacancyId;
      }
      // (Si no mandan filtros, admin puede ver todas; puedes forzar filtros si prefieres)
    } else {
      return res.status(403).json({ message: "Rol no autorizado" });
    }

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(100, Math.max(1, Number(limit) || 10));
    const skip = (pageNum - 1) * limitNum;

    const [items, total] = await Promise.all([
      applicationModel
        .find(filter)
        .populate({ path: "studentId", select: "name major" })
        .populate({
          path: "vacancyId",
          populate: { path: "companyId", select: "name industry" },
        })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      applicationModel.countDocuments(filter),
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

const toObjectId = (id) => new mongoose.Types.ObjectId(id);

/**
 * GET /app/v1/applications/my-companies?status=accepted|applied|reviewed|rejected
 * - Solo para role "student".
 * - Devuelve lista única de empresas (id, name, industry) donde el estudiante tiene postulaciones.
 * - Si pasas ?status=accepted, filtra por ese estado.
 */
export const getMyCompanies = async (req, res) => {
  try {
    const { role, studentId: tokenStudentId } = req.user ?? {};
    if (role !== "student" || !tokenStudentId) {
      return res.status(403).json({ message: "Acceso denegado" });
    }

    const { status } = req.query;
    const matchStage = { studentId: toObjectId(tokenStudentId) };
    if (status) matchStage.status = status; // opcional: accepted/applied/...

    const companies = await applicationModel.aggregate([
      { $match: matchStage },
      {
        $lookup: {
          from: "vacants",
          localField: "vacancyId",
          foreignField: "_id",
          as: "vac",
        },
      },
      { $unwind: "$vac" },
      {
        $group: {
          _id: "$vac.companyId", // empresas únicas
        },
      },
      {
        $lookup: {
          from: "companies",
          localField: "_id",
          foreignField: "_id",
          as: "company",
        },
      },
      { $unwind: "$company" },
      {
        $project: {
          _id: "$company._id",
          name: "$company.name",
          industry: "$company.industry",
        },
      },
      { $sort: { name: 1 } },
    ]);

    return res.status(200).json(companies);
  } catch (err) {
    return res.status(500).json({ message: err.message || "Error interno" });
  }
};

export const acceptApplication = async (req, res) => {
  try {
    const { role, companyId: tokenCompanyId } = req.user ?? {};
    if (role !== "company" || !tokenCompanyId) {
      return res.status(403).json({ message: "Acceso denegado" });
    }

    const { id } = req.params;
    if (!isId(id)) return res.status(400).json({ message: "ID inválido" });

    const app = await applicationModel.findById(id).populate({
      path: "vacancyId",
      select: "companyId"
    });
    if (!app) return res.status(404).json({ message: "Postulación no encontrada" });

    // Ownership: la vacante debe ser de la empresa del token
    if (String(app.vacancyId.companyId) !== String(tokenCompanyId)) {
      return res.status(403).json({ message: "No puedes actualizar postulaciones de otra empresa" });
    }

    app.status = "accepted";
    await app.save();

    const populated = await app.populate(populateApp);
    return res.status(200).json(populated);
  } catch (err) {
    return res.status(500).json({ message: err.message || "Error interno" });
  }
};

/**
 * PATCH /app/v1/applications/:id/reject
 * - Solo role "company"
 * - Nuevo status: "rejected"
 */
export const rejectApplication = async (req, res) => {
  try {
    const { role, companyId: tokenCompanyId } = req.user ?? {};
    if (role !== "company" || !tokenCompanyId) {
      return res.status(403).json({ message: "Acceso denegado" });
    }

    const { id } = req.params;
    if (!isId(id)) return res.status(400).json({ message: "ID inválido" });

    const app = await applicationModel.findById(id).populate({
      path: "vacancyId",
      select: "companyId"
    });
    if (!app) return res.status(404).json({ message: "Postulación no encontrada" });

    if (String(app.vacancyId.companyId) !== String(tokenCompanyId)) {
      return res.status(403).json({ message: "No puedes actualizar postulaciones de otra empresa" });
    }

    app.status = "rejected";
    await app.save();

    const populated = await app.populate(populateApp);
    return res.status(200).json(populated);
  } catch (err) {
    return res.status(500).json({ message: err.message || "Error interno" });
  }
};

/**
 * PATCH /app/v1/applications/:id/review
 * - Solo role "company"
 * - Nuevo status: "reviewed"
 */
export const reviewApplication = async (req, res) => {
  try {
    const { role, companyId: tokenCompanyId } = req.user ?? {};
    if (role !== "company" || !tokenCompanyId) {
      return res.status(403).json({ message: "Acceso denegado" });
    }

    const { id } = req.params;
    if (!isId(id)) return res.status(400).json({ message: "ID inválido" });

    const app = await applicationModel.findById(id).populate({
      path: "vacancyId",
      select: "companyId"
    });
    if (!app) return res.status(404).json({ message: "Postulación no encontrada" });

    if (String(app.vacancyId.companyId) !== String(tokenCompanyId)) {
      return res.status(403).json({ message: "No puedes actualizar postulaciones de otra empresa" });
    }

    app.status = "reviewed";
    await app.save();

    const populated = await app.populate(populateApp);
    return res.status(200).json(populated);
  } catch (err) {
    return res.status(500).json({ message: err.message || "Error interno" });
  }
};