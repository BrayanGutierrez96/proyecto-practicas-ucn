import {companyModel} from "../schemas/companies.model.js";

export const getCompanies = async (req, res) => {
  try {
    const companies = await companyModel.find().select("name _id");
    res.json(companies);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const createCompany = async (req, res) => {
    const { name, industry, location } = req.body; 
    try {
        const newCompany = new companyModel({ name, industry, location });
        const savedCompany = await newCompany.save();
        res.status(201).json(savedCompany);
    } catch (error) {
        res.status(500).json({ message: "Error creating company", error });
    }
};