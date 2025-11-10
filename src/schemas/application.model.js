import { Schema, model } from "mongoose";

const applicationSchema = new Schema(
  {
    studentId: { type: Schema.Types.ObjectId, ref: "Student", required: true },
    vacancyId: { type: Schema.Types.ObjectId, ref: "Vacant", required: true },
    status: {
      type: String,
      enum: ["applied", "reviewed", "accepted", "rejected"],
      default: "applied",
    },
  },
  { timestamps: true, versionKey: false }
);

applicationSchema.index({ studentId: 1, vacancyId: 1 }, { unique: true });

export const applicationModel = model("Application", applicationSchema);
