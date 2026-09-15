const express = require("express");
const prisma = require("../config/db");
const { requireAuth } = require("../middleware/auth");
const { awardXP } = require("../services/gamificationService");

const router = express.Router();

// Get module details with quizzes and challenges
router.get("/:id", requireAuth, async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.user_id;

    const moduleItem = await prisma.module.findUnique({
      where: { module_id: id },
      include: {
        course: {
          include: {
            modules: {
              select: { module_id: true, title: true, order_index: true, duration: true },
              orderBy: { order_index: "asc" },
            },
          },
        },
        quizzes: {
          select: {
            quiz_id: true,
            title: true,
            time_limit: true,
            xp_reward: true,
            _count: { select: { questions: true } },
          },
        },
        challenges: {
          select: {
            challenge_id: true,
            title: true,
            points: true,
            difficulty: true,
          },
        },
      },
    });

    if (!moduleItem) {
      return res.status(404).json({ success: false, message: "Module not found." });
    }

    // Get user progress for this module
    const progress = await prisma.progress.findUnique({
      where: {
        user_id_module_id: {
          user_id: userId,
          module_id: id,
        },
      },
    });

    // Get completed module IDs in this course to mark syllabus status
    const courseProgress = await prisma.progress.findMany({
      where: {
        user_id: userId,
        module_id: { in: moduleItem.course.modules.map((m) => m.module_id) },
        status: "COMPLETED",
      },
      select: { module_id: true },
    });
    const completedIds = new Set(courseProgress.map((p) => p.module_id));

    res.json({
      success: true,
      data: {
        ...moduleItem,
        is_completed: progress?.status === "COMPLETED",
        completed_module_ids: Array.from(completedIds),
      },
    });
  } catch (error) {
    next(error);
  }
});

// Mark module completed by student
router.post("/:id/complete", requireAuth, async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.user_id;

    const moduleItem = await prisma.module.findUnique({
      where: { module_id: id },
      include: { course: true },
    });

    if (!moduleItem) {
      return res.status(404).json({ success: false, message: "Module not found." });
    }

    const existingProgress = await prisma.progress.findUnique({
      where: {
        user_id_module_id: {
          user_id: userId,
          module_id: id,
        },
      },
    });

    const isFirstTime = !existingProgress || existingProgress.status !== "COMPLETED";

    const updatedProgress = await prisma.progress.upsert({
      where: {
        user_id_module_id: {
          user_id: userId,
          module_id: id,
        },
      },
      create: {
        user_id: userId,
        module_id: id,
        progress_percentage: 100,
        status: "COMPLETED",
        completed_at: new Date(),
      },
      update: {
        progress_percentage: 100,
        status: "COMPLETED",
        completed_at: new Date(),
      },
    });

    let gamifyResult = null;
    if (isFirstTime) {
      // Award 100 XP for completing a module
      gamifyResult = await awardXP(userId, 100, `Completed Module: ${moduleItem.title}`);

      // Check if this was the last module in the course
      const allModulesInCourse = await prisma.module.findMany({
        where: { course_id: moduleItem.course_id },
        select: { module_id: true },
      });

      const completedInCourse = await prisma.progress.count({
        where: {
          user_id: userId,
          module_id: { in: allModulesInCourse.map((m) => m.module_id) },
          status: "COMPLETED",
        },
      });

      if (completedInCourse === allModulesInCourse.length) {
        // Course Completed!
        await prisma.enrollment.updateMany({
          where: { user_id: userId, course_id: moduleItem.course_id },
          data: { status: "COMPLETED", completed_at: new Date() },
        });

        // Award 300 Bonus XP for Course Completion!
        await awardXP(userId, 300, `Completed Course: ${moduleItem.course.title}`);
      }
    }

    res.json({
      success: true,
      message: isFirstTime
        ? `Module completed! Earned +100 XP.`
        : "Module already completed.",
      data: {
        progress: updatedProgress,
        gamifyResult,
      },
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;