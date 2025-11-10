import {companyModel} from "../schemas/companies.model.js";

export const getCompanies = async (req, res) => {
    try {
        const companies = await companyModel.find();
        res.status(200).json(companies);
    } catch (error) {
        res.status(500).json({ message: "Error retrieving companies", error });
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