import { Schema, model } from "mongoose";
const companySchema = new Schema(
  {
    name: { type: String, required: true },
    industry: { type: String, required: true },
    location: { type: String, required: true },
  },
  { timestamps: true, versionKey: false }
);
export const companyModel = model("Company", companySchema);
