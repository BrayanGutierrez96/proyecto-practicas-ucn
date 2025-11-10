import { User } from "../schemas/user.model.js";
import { studentModel } from "../schemas/students.model.js";
import { companyModel } from "../schemas/companies.model.js";
import { vacanciesModel } from "../schemas/vacancies.model.js";
import { internshipReportModel } from "../schemas/internshipReport.model.js";
import { applicationModel } from "../schemas/application.model.js";
import bcrypt from "bcryptjs";

// 📌 USERS
export const adminListUsers = async (req, res) => {
  const users = await User.find();
  res.json(users);
};

export const adminCreateUser = async (req, res) => {
  try {
    const { email, password, role, studentId, companyId } = req.body;

    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: "Email ya registrado" });

    const hashed = await bcrypt.hash(password, 10);

    const user = await User.create({
      email,
      password: hashed,
      role,
      studentId: role === "student" ? studentId : null,
      companyId: role === "company" ? companyId : null,
    });

    res.status(201).json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const adminUpdateUser = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    res.json(user);
  } catch {
    res.status(500).json({ message: "Error actualizando usuario" });
  }
};

export const adminDeleteUser = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: "Usuario eliminado" });
  } catch {
    res.status(500).json({ message: "Error eliminando usuario" });
  }
};

// 📌 STUDENTS
export const adminListStudents = async (req, res) => {
  const students = await studentModel.find();
  res.json(students);
};

export const adminCreateStudent = async (req, res) => {
  const doc = await studentModel.create(req.body);
  res.status(201).json(doc);
};

export const adminDeleteStudent = async (req, res) => {
  await studentModel.findByIdAndDelete(req.params.id);
  res.json({ message: "Estudiante eliminado" });
};

// 📌 COMPANIES
export const adminListCompanies = async (req, res) => {
  const companies = await companyModel.find();
  res.json(companies);
};

export const adminCreateCompany = async (req, res) => {
  const doc = await companyModel.create(req.body);
  res.status(201).json(doc);
};

export const adminDeleteCompany = async (req, res) => {
  await companyModel.findByIdAndDelete(req.params.id);
  res.json({ message: "Empresa eliminada" });
};

// 📌 VACANCIES
export const adminListVacancies = async (req, res) => {
  const items = await vacanciesModel
    .find()
    .populate("companyId", "name industry");
  res.json(items);
};

export const adminCreateVacancy = async (req, res) => {
  const doc = await vacanciesModel.create(req.body);
  res.status(201).json(doc);
};

export const adminDeleteVacancy = async (req, res) => {
  await vacanciesModel.findByIdAndDelete(req.params.id);
  res.json({ message: "Vacante eliminada" });
};

// 📌 INTERNSHIP REPORTS
export const adminListReports = async (req, res) => {
  const items = await internshipReportModel
    .find()
    .populate("studentId", "name");
  res.json(items);
};

export const adminDeleteReport = async (req, res) => {
  await internshipReportModel.findByIdAndDelete(req.params.id);
  res.json({ message: "Reporte eliminado" });
};

// 📌 APPLICATIONS POSTULACIONES
export const adminListApplications = async (req, res) => {
  const items = await applicationModel
    .find()
    .populate("studentId", "name major")
    .populate("vacancyId", "position department");

  res.json(items);
};

export const adminUpdateApplicationStatus = async (req, res) => {
  const { status } = req.body; // accepted / rejected / reviewed

  if (!["accepted", "rejected", "reviewed"].includes(status))
    return res.status(400).json({ message: "Estado inválido" });

  const item = await applicationModel.findByIdAndUpdate(
    req.params.id,
    { status },
    { new: true }
  );

  res.json(item);
};
