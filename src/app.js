import constants from "./constants/constants.js";
import { connection } from "./db.js";
import express from "express";
import * as routes from "./routes/index.js";
import { errorHandler } from "./middlewares/errorHandler.js";
const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(errorHandler);
app.use("/app/v1/students", routes.studentRoutes);
app.use("/app/v1/companies", routes.companyRoutes);
app.use("/app/v1/internship-reports", routes.internshipReportRoutes);
app.use("/app/v1/vacancies", routes.vacanciesRoutes);
app.use("/app/v1/session", routes.sessionRoutes);
app.use("/app/v1/applications", routes.applicationsRoutes);
app.listen(constants.PORT, async () => {
  console.log(`Server running on port ${constants.PORT}`);
  await connection();
});
