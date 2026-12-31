
import { Router } from "express";
import { db } from "../prisma/db.js";

const router = Router();

// CREATE PROJECT
router.post("/", async (req, res) => {
  try {
    const { projectName, clientName, originalRequest } = req.body ?? {};

    if (
      typeof projectName !== "string" || !projectName.trim() ||
      typeof clientName !== "string" || !clientName.trim() ||
      typeof originalRequest !== "string" || !originalRequest.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Project name, client name and original request are required.",
      });
    }

    const project = await db.orm.public.Project.create({
      projectName: projectName.trim(),
      clientName: clientName.trim(),
      originalRequest: originalRequest.trim(),
    });

    return res.status(201).json({
      success: true,
      message: "Project created successfully!",
      data: project,
    });
  } catch (error) {
    console.error("Create project error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to create project.",
    });
  }
});

// GET ALL PROJECTS
router.get("/", async (req, res) => {
  try {
    const projects = await db.orm.public.Project.all();

    return res.status(200).json({
      success: true,
      count: projects.length,
      data: projects,
    });
  } catch (error) {
    console.error("Get projects error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch projects.",
    });
  }
});

// GET PROJECT BY ID
router.get("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID.",
      });
    }

    const project = await db.orm.public.Project
      .where({ id })
      .first();

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: project,
    });
  } catch (error) {
    console.error("Get project error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch project.",
    });
  }
});

// UPDATE PROJECT
router.put("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { projectName, clientName, originalRequest } = req.body ?? {};

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID.",
      });
    }

    if (
      typeof projectName !== "string" || !projectName.trim() ||
      typeof clientName !== "string" || !clientName.trim() ||
      typeof originalRequest !== "string" || !originalRequest.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "All project fields are required.",
      });
    }

    const project = await db.orm.public.Project
      .where({ id })
      .updateFirst({
        projectName: projectName.trim(),
        clientName: clientName.trim(),
        originalRequest: originalRequest.trim(),
      });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Project updated successfully!",
      data: project,
    });
  } catch (error) {
    console.error("Update project error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update project.",
    });
  }
});

// DELETE PROJECT
router.delete("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID.",
      });
    }

    const project = await db.orm.public.Project
      .where({ id })
      .deleteFirst();

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Project deleted successfully!",
    });
  } catch (error) {
    console.error("Delete project error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to delete project.",
    });
  }
});

export default router;
