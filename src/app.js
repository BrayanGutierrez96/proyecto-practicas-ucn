import constants from "./constants/constants.js";
import { connection } from "./db.js";
import express from "express";
import * as routes from "./routes/index.js";
import { errorHandler } from "./middlewares/errorHandler.js";
import cors from "cors";

const createApp = async () => {
  await connection();

  const app = express();

  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Rutas
  app.use("/app/v1/students", routes.studentRoutes);
  app.use("/app/v1/companies", routes.companyRoutes);
  app.use("/app/v1/internship-reports", routes.internshipReportRoutes);
  app.use("/app/v1/vacancies", routes.vacanciesRoutes);
  app.use("/app/v1/session", routes.sessionRoutes);
  app.use("/app/v1/applications", routes.applicationsRoutes);
  app.use("/app/v1/admin", routes.admin);

  // Healthcheck
  app.get("/api/health", (_req, res) => res.json({ ok: true }));

  app.use(errorHandler);

  return app;
};

export default createApp;

if (!process.env.VERCEL) {
  const PORT = constants.PORT || 3000;
  (async () => {
    const app = await createApp();
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })();
}
