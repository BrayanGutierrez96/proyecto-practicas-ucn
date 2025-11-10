import { Schema, model } from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true },
    role: { type: String, enum: ["student", "company", "admin"], default: "student" },
    studentId: { type: Schema.Types.ObjectId, ref: "Student", default: null },
    companyId: { type: Schema.Types.ObjectId, ref: "Company", default: null }
  },
  { timestamps: true }
);

// hash password
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 10);
});

// validate password
userSchema.methods.comparePassword = async function (pass) {
  return bcrypt.compare(pass, this.password);
};

export const User = model("User", userSchema);
