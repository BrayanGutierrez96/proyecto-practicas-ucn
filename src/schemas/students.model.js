import { model, Schema } from "mongoose";
const studentSchema = new Schema({
    name: { type: String, required: true },
    age: { type: Number, required: true },
    major: { type: String, required: true }
},{ timestamps: true, versionKey: false });

export const studentModel = model("Student", studentSchema);