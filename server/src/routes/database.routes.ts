import { Router } from "express";
import { db } from "../prisma/db.js";

const router = Router();

router.get("/", async (req, res) => {
  try {
    await db.connect();

    res.status(200).json({
      success: true,
      message: "BriefReady database connected successfully!",
    });
  } catch (error) {
    console.error("Database connection failed:", error);

    res.status(500).json({
      success: false,
      message: "Database connection failed",
    });
  }
});

export default router;