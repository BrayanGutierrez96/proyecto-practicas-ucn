import { connect } from "mongoose";
import constants from "./constants/constants.js";
export const connection = async () => {
  console.log("Connecting to MongoDB...");
  try {
    await connect(constants.DB_URL);
    console.log("DB connected");
  } catch (error) {
    console.error("DB connection error:", error);
  }
};
