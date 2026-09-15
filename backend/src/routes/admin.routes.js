const express = require("express");
const prisma = require("../config/db");
const { requireAuth, requireAdmin } = require("../middleware/auth");

const router = express.Router();

// Require Admin authorization for all endpoints in this router
router.use(requireAuth, requireAdmin);

// Platform Overview Metrics
router.get("/metrics", async (req, res, next) => {
  try {
    const [
      totalUsers,
      totalStudents,
      totalCourses,
      totalModules,
      totalQuizzes,
      totalChallenges,
      totalPointsAgg,
      totalEnrollments,
      completedEnrollments,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { role: "STUDENT" } }),
      prisma.course.count(),
      prisma.module.count(),
      prisma.quiz.count(),
      prisma.challenge.count(),
      prisma.userPoint.aggregate({ _sum: { points: true } }),
      prisma.enrollment.count(),
      prisma.enrollment.count({ where: { status: "COMPLETED" } }),
    ]);

    // Popular skills by student selection
    const skills = await prisma.skill.findMany({
      include: {
        _count: { select: { user_skills: true, courses: true } },
      },
      orderBy: { user_skills: { _count: "desc" } },
      take: 6,
    });

    // Recent activity stream
    const recentActivity = await prisma.userPoint.findMany({
      take: 10,
      orderBy: { created_at: "desc" },
      include: {
        user: { select: { name: true, email: true, avatar: true } },
      },
    });

    res.json({
      success: true,
      data: {
        totalUsers,
        totalStudents,
        totalCourses,
        totalModules,
        totalQuizzes,
        totalChallenges,
        totalXpDistributed: totalPointsAgg._sum.points || 0,
        totalEnrollments,
        completionRate:
          totalEnrollments > 0 ? Math.round((completedEnrollments / totalEnrollments) * 100) : 0,
        popularSkills: skills.map((s) => ({
          id: s.skill_id,
          name: s.name,
          category: s.category,
          studentsCount: s._count.user_skills,
          coursesCount: s._count.courses,
        })),
        recentActivity,
      },
    });
  } catch (error) {
    next(error);
  }
});

// Users Management
router.get("/users", async (req, res, next) => {
  try {
    const users = await prisma.user.findMany({
      include: {
        profile: true,
        _count: { select: { enrollments: true, badges: true } },
        leaderboard_entry: { select: { total_xp: true, level: true, rank: true } },
      },
      orderBy: { created_at: "desc" },
    });

    res.json({ success: true, data: users });
  } catch (error) {
    next(error);
  }
});

router.patch("/users/:id/role", async (req, res, next) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    const updated = await prisma.user.update({
      where: { user_id: id },
      data: { role: role.toUpperCase() === "ADMIN" ? "ADMIN" : "STUDENT" },
    });

    res.json({ success: true, message: `User role updated to ${updated.role}.`, data: updated });
  } catch (error) {
    next(error);
  }
});

router.delete("/users/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    if (id === req.user.user_id) {
      return res.status(400).json({ success: false, message: "Cannot delete your own admin account." });
    }

    await prisma.user.delete({ where: { user_id: id } });
    res.json({ success: true, message: "User account deleted successfully." });
  } catch (error) {
    next(error);
  }
});

// Skills CRUD
router.post("/skills", async (req, res, next) => {
  try {
    const { name, description, icon, category = "Technical" } = req.body;
    if (!name || !description) {
      return res.status(400).json({ success: false, message: "Name and description are required." });
    }

    const skill = await prisma.skill.create({
      data: { name, description, icon: icon || "Award", category },
    });

    res.status(201).json({ success: true, message: "Skill created.", data: skill });
  } catch (error) {
    next(error);
  }
});

router.delete("/skills/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    await prisma.skill.delete({ where: { skill_id: id } });
    res.json({ success: true, message: "Skill deleted." });
  } catch (error) {
    next(error);
  }
});

// Courses CRUD
router.post("/courses", async (req, res, next) => {
  try {
    const { skill_id, title, description, level = "BEGINNER", duration, instructor, thumbnail } = req.body;
    if (!skill_id || !title || !description) {
      return res.status(400).json({ success: false, message: "Skill, title, and description are required." });
    }

    const course = await prisma.course.create({
      data: {
        skill_id,
        title,
        description,
        level: level.toUpperCase(),
        duration: duration || "10 Hours",
        instructor: instructor || "SkillQuest Faculty",
        thumbnail: thumbnail || "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&auto=format&fit=crop&q=80",
      },
    });

    res.status(201).json({ success: true, message: "Course created successfully.", data: course });
  } catch (error) {
    next(error);
  }
});

router.delete("/courses/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    await prisma.course.delete({ where: { course_id: id } });
    res.json({ success: true, message: "Course deleted successfully." });
  } catch (error) {
    next(error);
  }
});

// Modules CRUD
router.post("/modules", async (req, res, next) => {
  try {
    const { course_id, title, content, duration = "25 mins", order_index = 1 } = req.body;
    if (!course_id || !title || !content) {
      return res.status(400).json({ success: false, message: "Course ID, title, and content are required." });
    }

    const moduleItem = await prisma.module.create({
      data: {
        course_id,
        title,
        content,
        duration,
        order_index: Number(order_index),
      },
    });

    res.status(201).json({ success: true, message: "Module created successfully.", data: moduleItem });
  } catch (error) {
    next(error);
  }
});

// Quizzes & Questions Creation
router.post("/quizzes", async (req, res, next) => {
  try {
    const { module_id, title, time_limit = 300, xp_reward = 100, questions = [] } = req.body;
    if (!module_id || !title) {
      return res.status(400).json({ success: false, message: "Module ID and title are required." });
    }

    const quiz = await prisma.quiz.create({
      data: {
        module_id,
        title,
        time_limit: Number(time_limit),
        xp_reward: Number(xp_reward),
        questions: {
          create: questions.map((q) => ({
            question_text: q.question_text,
            options: q.options,
            correct_option: Number(q.correct_option),
            explanation: q.explanation || "",
          })),
        },
      },
      include: { questions: true },
    });

    res.status(201).json({ success: true, message: "Quiz and questions created.", data: quiz });
  } catch (error) {
    next(error);
  }
});

// Challenges Creation
router.post("/challenges", async (req, res, next) => {
  try {
    const { module_id, title, description, starter_code, test_cases, points = 150, difficulty = "INTERMEDIATE" } = req.body;
    if (!module_id || !title || !starter_code) {
      return res.status(400).json({ success: false, message: "Module ID, title, and starter code are required." });
    }

    const challenge = await prisma.challenge.create({
      data: {
        module_id,
        title,
        description,
        starter_code,
        test_cases: test_cases || [],
        points: Number(points),
        difficulty: difficulty.toUpperCase(),
      },
    });

    res.status(201).json({ success: true, message: "Challenge created.", data: challenge });
  } catch (error) {
    next(error);
  }
});

module.exports = router;