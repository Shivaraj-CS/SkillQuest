const express = require("express");
const prisma = require("../config/db");
const { requireAuth } = require("../middleware/auth");
const { awardXP } = require("../services/gamificationService");

const router = express.Router();

// List courses with filter by skill, difficulty level, and search
router.get("/", async (req, res, next) => {
  try {
    const { skillId, level, search } = req.query;

    const where = {};
    if (skillId) where.skill_id = skillId;
    if (level) where.level = level.toUpperCase();
    if (search) {
      where.OR = [
        { title: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
      ];
    }

    const courses = await prisma.course.findMany({
      where,
      include: {
        skill: true,
        modules: {
          select: { module_id: true, title: true, order_index: true, duration: true },
          orderBy: { order_index: "asc" },
        },
        _count: { select: { enrollments: true, modules: true } },
      },
      orderBy: { created_at: "asc" },
    });

    res.json({ success: true, data: courses });
  } catch (error) {
    next(error);
  }
});

// Get single course details with modules & user enrollment status
router.get("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.headers.authorization ? req.user?.user_id : null;

    const course = await prisma.course.findUnique({
      where: { course_id: id },
      include: {
        skill: true,
        modules: {
          include: {
            quizzes: { select: { quiz_id: true, title: true, time_limit: true, xp_reward: true } },
            challenges: { select: { challenge_id: true, title: true, points: true, difficulty: true } },
          },
          orderBy: { order_index: "asc" },
        },
      },
    });

    if (!course) {
      return res.status(404).json({ success: false, message: "Course not found." });
    }

    res.json({ success: true, data: course });
  } catch (error) {
    next(error);
  }
});

// Enroll current user in a course
router.post("/:id/enroll", requireAuth, async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.user_id;

    const course = await prisma.course.findUnique({
      where: { course_id: id },
      include: { modules: { orderBy: { order_index: "asc" } } },
    });

    if (!course) {
      return res.status(404).json({ success: false, message: "Course not found." });
    }

    const existingEnrollment = await prisma.enrollment.findUnique({
      where: {
        user_id_course_id: {
          user_id: userId,
          course_id: id,
        },
      },
    });

    if (existingEnrollment) {
      return res.json({
        success: true,
        message: "Already enrolled in this course.",
        data: existingEnrollment,
      });
    }

    const enrollment = await prisma.enrollment.create({
      data: {
        user_id: userId,
        course_id: id,
        status: "IN_PROGRESS",
      },
    });

    // Initialize progress for the first module if not already created
    if (course.modules.length > 0) {
      await prisma.progress.upsert({
        where: {
          user_id_module_id: {
            user_id: userId,
            module_id: course.modules[0].module_id,
          },
        },
        create: {
          user_id: userId,
          module_id: course.modules[0].module_id,
          status: "IN_PROGRESS",
          progress_percentage: 0,
        },
        update: {},
      });
    }

    // Award initial enrollment XP bonus
    await awardXP(userId, 50, `Enrolled in Course: ${course.title}`);

    res.status(201).json({
      success: true,
      message: `Enrolled in ${course.title}! +50 XP bonus.`,
      data: enrollment,
    });
  } catch (error) {
    next(error);
  }
});

// Get user's enrolled courses with progress
router.get("/user/enrolled", requireAuth, async (req, res, next) => {
  try {
    const enrollments = await prisma.enrollment.findMany({
      where: { user_id: req.user.user_id },
      include: {
        course: {
          include: {
            skill: true,
            modules: {
              select: { module_id: true, title: true, order_index: true },
              orderBy: { order_index: "asc" },
            },
          },
        },
      },
      orderBy: { enrolled_at: "desc" },
    });

    // Compute progress percentage for each enrolled course
    const userProgress = await prisma.progress.findMany({
      where: { user_id: req.user.user_id, status: "COMPLETED" },
      select: { module_id: true },
    });
    const completedModuleIds = new Set(userProgress.map((p) => p.module_id));

    const enriched = enrollments.map((enr) => {
      const totalModules = enr.course.modules.length;
      const completedModules = enr.course.modules.filter((m) =>
        completedModuleIds.has(m.module_id)
      ).length;
      const progressPercent = totalModules > 0 ? Math.round((completedModules / totalModules) * 100) : 0;

      // Find current active module to continue
      const nextModule = enr.course.modules.find((m) => !completedModuleIds.has(m.module_id)) || enr.course.modules[0];

      return {
        ...enr,
        progressPercent,
        completedModules,
        totalModules,
        nextModule,
      };
    });

    res.json({ success: true, data: enriched });
  } catch (error) {
    next(error);
  }
});

module.exports = router;