
import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import healthRoutes from "./routes/health.routes.js";
import databaseRoutes from "./routes/database.routes.js";
import projectRoutes from "./routes/project.routes.js";
import requirementRoutes from "./routes/requirement.routes.js";
import clarificationRoutes from "./routes/clarification.routes.js";
import briefRoutes from "./routes/brief.routes.js";
import aiRoutes from "./routes/ai.routes.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// API Routes
app.use("/api/health", healthRoutes);
app.use("/api/database", databaseRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/requirements", requirementRoutes);
app.use("/api/clarifications", clarificationRoutes);
app.use("/api/briefs", briefRoutes);
app.use("/api/ai", aiRoutes);

app.listen(Number(PORT), "0.0.0.0", () => {
  console.log(`BriefReady backend running on port ${PORT}`);
});
