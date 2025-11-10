import { Schema, model } from "mongoose";

const internshipReportSchema = new Schema(
  {
    title: { type: String, required: true },
    content: { type: String, required: true },
    studentId: { type: Schema.Types.ObjectId, ref: "Student", required: true },
    companyId: { type: Schema.Types.ObjectId, ref: "Company", required: true },
  },
  { timestamps: true, versionKey: false }
);

export const internshipReportModel = model(
  "InternshipReport",
  internshipReportSchema
);
