import { Schema, model } from "mongoose";
const vacanciesSchema = new Schema(
  {
    position: { type: String, required: true },
    department: { type: String, required: true },
    location: { type: String, required: true },
    salary: { type: Number, required: true },
    companyId: { type: Schema.Types.ObjectId, ref: "Company", required: true },
  },
  { timestamps: true, versionKey: false }
);
export const vacanciesModel = model("Vacant", vacanciesSchema);