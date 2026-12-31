
import { Router } from "express";
import { db } from "../prisma/db.js";

const router = Router();

// CREATE OR SAVE BRIEF
router.post("/", async (req, res) => {
  try {
    const { projectId, content } = req.body ?? {};

    if (
      !Number.isInteger(projectId) ||
      projectId <= 0 ||
      typeof content !== "string" ||
      !content.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Project ID and brief content are required.",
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

    // Check whether a brief already exists for this project
    const existingBrief = await db.orm.public.Brief
      .where({ projectId })
      .first();

    let brief;

    if (existingBrief) {
      brief = await db.orm.public.Brief
        .where({ projectId })
        .updateFirst({
          content: content.trim(),
        });
    } else {
      brief = await db.orm.public.Brief.create({
        projectId,
        content: content.trim(),
      });
    }

    return res.status(200).json({
      success: true,
      message: "Brief saved successfully!",
      data: brief,
    });
  } catch (error) {
    console.error("Save brief error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to save brief.",
    });
  }
});

// GET BRIEF BY PROJECT ID
router.get("/project/:projectId", async (req, res) => {
  try {
    const projectId = Number(req.params.projectId);

    if (!Number.isInteger(projectId) || projectId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID.",
      });
    }

    const brief = await db.orm.public.Brief
      .where({ projectId })
      .first();

    if (!brief) {
      return res.status(404).json({
        success: false,
        message: "Brief not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: brief,
    });
  } catch (error) {
    console.error("Get brief error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch brief.",
    });
  }
});

// UPDATE BRIEF
router.put("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { content } = req.body ?? {};

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid brief ID.",
      });
    }

    if (typeof content !== "string" || !content.trim()) {
      return res.status(400).json({
        success: false,
        message: "Brief content is required.",
      });
    }

    const brief = await db.orm.public.Brief
      .where({ id })
      .updateFirst({
        content: content.trim(),
      });

    if (!brief) {
      return res.status(404).json({
        success: false,
        message: "Brief not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Brief updated successfully!",
      data: brief,
    });
  } catch (error) {
    console.error("Update brief error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update brief.",
    });
  }
});

// DELETE BRIEF
router.delete("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid brief ID.",
      });
    }

    const brief = await db.orm.public.Brief
      .where({ id })
      .deleteFirst();

    if (!brief) {
      return res.status(404).json({
        success: false,
        message: "Brief not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Brief deleted successfully!",
    });
  } catch (error) {
    console.error("Delete brief error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to delete brief.",
    });
  }
});

export default router;
