const express = require("express");
const prisma = require("../config/db");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

router.get("/", requireAuth, async (req, res, next) => {
  try {
    const userId = req.user.user_id;

    // 1. Enrollments & Course Completion
    const enrollments = await prisma.enrollment.findMany({
      where: { user_id: userId },
      include: {
        course: {
          include: {
            modules: { select: { module_id: true } },
          },
        },
      },
    });

    const userProgress = await prisma.progress.findMany({
      where: { user_id: userId, status: "COMPLETED" },
      select: { module_id: true },
    });
    const completedSet = new Set(userProgress.map((p) => p.module_id));

    let totalModulesAcrossCourses = 0;
    let completedModulesAcrossCourses = 0;

    const courseStats = enrollments.map((enr) => {
      const totalMods = enr.course.modules.length;
      const completedMods = enr.course.modules.filter((m) => completedSet.has(m.module_id)).length;
      totalModulesAcrossCourses += totalMods;
      completedModulesAcrossCourses += completedMods;

      return {
        course_id: enr.course_id,
        title: enr.course.title,
        status: enr.status,
        totalMods,
        completedMods,
        percentage: totalMods > 0 ? Math.round((completedMods / totalMods) * 100) : 0,
      };
    });

    const overallProgressPercent =
      totalModulesAcrossCourses > 0
        ? Math.round((completedModulesAcrossCourses / totalModulesAcrossCourses) * 100)
        : 0;

    // 2. Quiz Performance
    const quizAttempts = await prisma.quizAttempt.findMany({
      where: { user_id: userId },
    });
    const totalQuizAttempts = quizAttempts.length;
    const passedQuizzes = quizAttempts.filter((q) => q.passed).length;
    let totalScore = 0;
    let totalPossible = 0;
    quizAttempts.forEach((q) => {
      totalScore += q.score;
      totalPossible += q.total_questions;
    });
    const quizAccuracyPercent = totalPossible > 0 ? Math.round((totalScore / totalPossible) * 100) : 0;

    // 3. Challenge Performance
    const challengeAttempts = await prisma.challengeAttempt.findMany({
      where: { user_id: userId },
    });
    const totalChallengeAttempts = challengeAttempts.length;
    const passedChallenges = challengeAttempts.filter((c) => c.status === "PASSED").length;

    // 4. Past 7 Days XP Trend
    const past7Days = [];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split("T")[0];
      const dayName = d.toLocaleDateString("en-US", { weekday: "short" });
      past7Days.push({ date: dateStr, day: dayName, xp: 0 });
    }

    const sevenDaysAgo = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6);
    const recentPoints = await prisma.userPoint.findMany({
      where: {
        user_id: userId,
        created_at: { gte: sevenDaysAgo },
      },
    });

    recentPoints.forEach((p) => {
      const pointDateStr = new Date(p.created_at).toISOString().split("T")[0];
      const dayObj = past7Days.find((d) => d.date === pointDateStr);
      if (dayObj) {
        dayObj.xp += p.points;
      }
    });

    // 5. User Skill Distribution
    const userSkills = await prisma.userSkill.findMany({
      where: { user_id: userId },
      include: { skill: true },
    });

    const skillDistribution = userSkills.map((us) => ({
      skill: us.skill.name,
      level: us.level,
      score: us.level === "ADVANCED" ? 90 : us.level === "INTERMEDIATE" ? 65 : 40,
    }));

    res.json({
      success: true,
      data: {
        overallProgressPercent,
        completedModules: completedModulesAcrossCourses,
        totalModules: totalModulesAcrossCourses,
        courseStats,
        quizzes: {
          totalAttempts: totalQuizAttempts,
          passedCount: passedQuizzes,
          accuracyPercent: quizAccuracyPercent,
        },
        challenges: {
          totalAttempts: totalChallengeAttempts,
          passedCount: passedChallenges,
        },
        weeklyXpTrend: past7Days,
        skillDistribution,
      },
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;