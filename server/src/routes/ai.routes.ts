
import { Router } from "express";
import { db } from "../prisma/db.js";
import {
  analyzeClientRequest,
  generateClarificationQuestions,
  AIServiceError,
} from "../services/ai.service.js";

const router = Router();

// ANALYZE CLIENT REQUEST
router.post("/analyze/:projectId", async (req, res) => {
  try {
    const projectId = Number(req.params.projectId);

    if (!Number.isInteger(projectId) || projectId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID.",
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

    if (!project.originalRequest?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Original client request is empty.",
      });
    }

    const existingRequirements = await db.orm.public.Requirement
      .where({ projectId })
      .all();

    if (existingRequirements.length > 0) {
      return res.status(409).json({
        success: false,
        message: "Requirements already exist for this project.",
        data: existingRequirements,
      });
    }

    const analysis = await analyzeClientRequest(
      project.originalRequest
    );

    if (analysis.requirements.length === 0) {
      return res.status(502).json({
        success: false,
        message: "AI could not identify any requirements.",
      });
    }

    const savedRequirements = [];

    for (const item of analysis.requirements) {
      const requirement = await db.orm.public.Requirement.create({
        projectId,
        title: item.title,
        description: item.description,
        category: item.category,
        status: item.status,
        sourceQuote: item.sourceQuote,
      });

      savedRequirements.push(requirement);
    }

    return res.status(200).json({
      success: true,
      message: "Client request analyzed successfully!",
      data: {
        requirements: savedRequirements,
        vagueTerms: analysis.vagueTerms,
      },
    });
  } catch (error) {
    console.error("AI analysis route error:", error);

    if (error instanceof AIServiceError) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "An unexpected error occurred during AI analysis.",
    });
  }
});

// GENERATE CLARIFICATION QUESTIONS
router.post("/clarifications/:projectId", async (req, res) => {
  try {
    const projectId = Number(req.params.projectId);

    if (!Number.isInteger(projectId) || projectId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID.",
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

    const existingClarifications =
      await db.orm.public.Clarification
        .where({ projectId })
        .all();

    // Separate requirement-linked questions from old demo questions.
    const linkedClarifications = existingClarifications.filter(
      (item) => item.requirementId !== null
    );

    const oldDemoClarifications = existingClarifications.filter(
      (item) => item.requirementId === null
    );

    // Delete only old demo questions for this project.
    for (const item of oldDemoClarifications) {
      await db.orm.public.Clarification
        .where({ id: item.id })
        .deleteFirst();
    }

    // Reuse previously generated AI questions.
    if (linkedClarifications.length > 0) {
      const requirements = await db.orm.public.Requirement
        .where({ projectId })
        .all();

      const mapped = linkedClarifications.map((item) => {
        const requirement = requirements.find(
          (req) => req.id === item.requirementId
        );

        return {
          ...item,
          category:
            requirement?.status === "UNCLEAR"
              ? "Unclear"
              : "Missing",
          relatedTo:
            requirement?.title ?? "Project clarification",
        };
      });

      return res.status(200).json({
        success: true,
        message: "Saved clarification questions loaded successfully.",
        data: mapped,
      });
    }

    const requirements = await db.orm.public.Requirement
      .where({ projectId })
      .all();

    if (requirements.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Analyze the client request before generating questions.",
      });
    }

    // Generate fresh questions using Gemini AI.
    const questions = await generateClarificationQuestions(
      requirements.map((item) => ({
        id: item.id,
        title: item.title,
        description: item.description,
        category: item.category,
        status: item.status,
      }))
    );

    const savedQuestions = [];

    for (const item of questions) {
      const requirement = requirements.find(
        (req) => req.id === item.requirementId
      );

      if (!requirement) continue;

      const saved = await db.orm.public.Clarification.create({
        projectId,
        requirementId: item.requirementId,
        question: item.question,
      });

      savedQuestions.push({
        ...saved,
        category:
          requirement.status === "UNCLEAR"
            ? "Unclear"
            : "Missing",
        relatedTo: requirement.title,
      });
    }

    return res.status(200).json({
      success: true,
      message: "AI clarification questions generated successfully!",
      data: savedQuestions,
    });
  } catch (error) {
    console.error("AI clarification route error:", error);

    if (error instanceof AIServiceError) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message:
        "An unexpected error occurred while generating clarification questions.",
    });
  }
});

export default router;
