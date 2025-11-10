import {studentModel} from "../schemas/students.model.js";
export const getStudents = async (req, res) => {
    try {
        const students = await studentModel.find();
        res.status(200).json(students);
    } catch (error) {
        res.status(500).json({ message: "Error retrieving students", error });
    }
};
export const createStudent = async (req, res) => {
    const { name, age, major } = req.body;
    try {
        const newStudent = new studentModel({ name, age, major });
        const savedStudent = await newStudent.save();
        res.status(201).json(savedStudent);
    } catch (error) {
        res.status(500).json({ message: "Error creating student", error });
    }
};