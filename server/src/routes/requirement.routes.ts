
import { Router } from "express";
import { db } from "../prisma/db.js";

const router = Router();

// CREATE REQUIREMENT
router.post("/", async (req, res) => {
  try {
    const {
      projectId,
      title,
      description,
      category,
      status,
      sourceQuote,
    } = req.body ?? {};

    if (
      !Number.isInteger(projectId) ||
      projectId <= 0 ||
      typeof title !== "string" ||
      !title.trim() ||
      typeof description !== "string" ||
      !description.trim() ||
      typeof category !== "string" ||
      !category.trim() ||
      typeof status !== "string" ||
      !status.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Project ID, title, description, category and status are required.",
      });
    }

    const project = await db.orm.public.Project
      .where({ id: projectId })
      .first();

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found.",
      });
    }

    const requirement = await db.orm.public.Requirement.create({
      projectId,
      title: title.trim(),
      description: description.trim(),
      category: category.trim(),
      status: status.trim(),
      sourceQuote:
        typeof sourceQuote === "string" && sourceQuote.trim()
          ? sourceQuote.trim()
          : null,
    });

    return res.status(201).json({
      success: true,
      message: "Requirement created successfully!",
      data: requirement,
    });
  } catch (error) {
    console.error("Create requirement error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to create requirement.",
    });
  }
});

// GET ALL REQUIREMENTS
router.get("/", async (req, res) => {
  try {
    const requirements = await db.orm.public.Requirement.all();

    return res.status(200).json({
      success: true,
      count: requirements.length,
      data: requirements,
    });
  } catch (error) {
    console.error("Get requirements error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch requirements.",
    });
  }
});

// GET REQUIREMENTS BY PROJECT ID
router.get("/project/:projectId", async (req, res) => {
  try {
    const projectId = Number(req.params.projectId);

    if (!Number.isInteger(projectId) || projectId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID.",
      });
    }

    const requirements = await db.orm.public.Requirement
      .where({ projectId })
      .all();

    return res.status(200).json({
      success: true,
      count: requirements.length,
      data: requirements,
    });
  } catch (error) {
    console.error("Get project requirements error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch project requirements.",
    });
  }
});

// UPDATE REQUIREMENT
router.put("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    const {
      title,
      description,
      category,
      status,
      sourceQuote,
    } = req.body ?? {};

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid requirement ID.",
      });
    }

    if (
      typeof title !== "string" ||
      !title.trim() ||
      typeof description !== "string" ||
      !description.trim() ||
      typeof category !== "string" ||
      !category.trim() ||
      typeof status !== "string" ||
      !status.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "All requirement fields are required.",
      });
    }

    const requirement = await db.orm.public.Requirement
      .where({ id })
      .updateFirst({
        title: title.trim(),
        description: description.trim(),
        category: category.trim(),
        status: status.trim(),
        sourceQuote:
          typeof sourceQuote === "string" && sourceQuote.trim()
            ? sourceQuote.trim()
            : null,
      });

    if (!requirement) {
      return res.status(404).json({
        success: false,
        message: "Requirement not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Requirement updated successfully!",
      data: requirement,
    });
  } catch (error) {
    console.error("Update requirement error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update requirement.",
    });
  }
});

// DELETE REQUIREMENT
router.delete("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid requirement ID.",
      });
    }

    const requirement = await db.orm.public.Requirement
      .where({ id })
      .deleteFirst();

    if (!requirement) {
      return res.status(404).json({
        success: false,
        message: "Requirement not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Requirement deleted successfully!",
    });
  } catch (error) {
    console.error("Delete requirement error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to delete requirement.",
    });
  }
});

export default router;
