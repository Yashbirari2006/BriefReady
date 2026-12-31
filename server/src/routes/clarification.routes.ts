
import { Router } from "express";
import { db } from "../prisma/db.js";

const router = Router();

// CREATE CLARIFICATION
router.post("/", async (req, res) => {
  try {
    const { projectId, requirementId, question } = req.body ?? {};

    if (
      !Number.isInteger(projectId) ||
      projectId <= 0 ||
      typeof question !== "string" ||
      !question.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Project ID and question are required.",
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

    if (requirementId !== undefined && requirementId !== null) {
      if (!Number.isInteger(requirementId) || requirementId <= 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid requirement ID.",
        });
      }

      const requirement = await db.orm.public.Requirement
        .where({ id: requirementId })
        .first();

      if (!requirement || requirement.projectId !== projectId) {
        return res.status(400).json({
          success: false,
          message: "Requirement does not belong to this project.",
        });
      }
    }

    const clarification = await db.orm.public.Clarification.create({
      projectId,
      requirementId: requirementId ?? null,
      question: question.trim(),
    });

    return res.status(201).json({
      success: true,
      message: "Clarification created successfully!",
      data: clarification,
    });
  } catch (error) {
    console.error("Create clarification error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to create clarification.",
    });
  }
});

// GET ALL CLARIFICATIONS
router.get("/", async (req, res) => {
  try {
    const clarifications = await db.orm.public.Clarification.all();

    return res.status(200).json({
      success: true,
      count: clarifications.length,
      data: clarifications,
    });
  } catch (error) {
    console.error("Get clarifications error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch clarifications.",
    });
  }
});

// GET CLARIFICATIONS BY PROJECT ID
router.get("/project/:projectId", async (req, res) => {
  try {
    const projectId = Number(req.params.projectId);

    if (!Number.isInteger(projectId) || projectId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID.",
      });
    }

    const clarifications = await db.orm.public.Clarification
      .where({ projectId })
      .all();

    return res.status(200).json({
      success: true,
      count: clarifications.length,
      data: clarifications,
    });
  } catch (error) {
    console.error("Get project clarifications error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch project clarifications.",
    });
  }
});

// UPDATE CLARIFICATION ANSWER
router.put("/:id/answer", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { answer } = req.body ?? {};

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid clarification ID.",
      });
    }

    if (typeof answer !== "string" || !answer.trim()) {
      return res.status(400).json({
        success: false,
        message: "A non-empty answer is required.",
      });
    }

    const clarification = await db.orm.public.Clarification
      .where({ id })
      .updateFirst({
        answer: answer.trim(),
        status: "ANSWERED",
      });

    if (!clarification) {
      return res.status(404).json({
        success: false,
        message: "Clarification not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Clarification answer saved successfully!",
      data: clarification,
    });
  } catch (error) {
    console.error("Save clarification answer error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to save clarification answer.",
    });
  }
});

// DELETE CLARIFICATION
router.delete("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid clarification ID.",
      });
    }

    const clarification = await db.orm.public.Clarification
      .where({ id })
      .deleteFirst();

    if (!clarification) {
      return res.status(404).json({
        success: false,
        message: "Clarification not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Clarification deleted successfully!",
    });
  } catch (error) {
    console.error("Delete clarification error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to delete clarification.",
    });
  }
});

export default router;
