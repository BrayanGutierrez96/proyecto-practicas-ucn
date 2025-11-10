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
    const { position, department, location, salary, companyId } = req.body;
    const newVacancy = new vacanciesModel({
      position,
      department,
      location,
      salary,
      companyId,
    });
    const savedVacancy = await newVacancy.save();
    res.status(201).json(savedVacancy);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error creating vacancy", error: error.message });
  }
};
