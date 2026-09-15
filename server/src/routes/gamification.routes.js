const express = require("express");
const prisma = require("../config/db");
const { requireAuth } = require("../middleware/auth");
const { getLevelInfo, LEVEL_TIERS } = require("../services/gamificationService");

const router = express.Router();

// Get user gamification overview
router.get("/stats", requireAuth, async (req, res, next) => {
  try {
    const userId = req.user.user_id;

    const [user, pointsAgg, badgesCount, userRank, completedModules, completedQuizzes, completedChallenges] =
      await Promise.all([
        prisma.user.findUnique({
          where: { user_id: userId },
          select: { streak_count: true, last_active: true },
        }),
        prisma.userPoint.aggregate({
          where: { user_id: userId },
          _sum: { points: true },
        }),
        prisma.userBadge.count({ where: { user_id: userId } }),
        prisma.leaderboard.findUnique({
          where: { user_id: userId },
          select: { rank: true, weekly_xp: true, monthly_xp: true },
        }),
        prisma.progress.count({ where: { user_id: userId, status: "COMPLETED" } }),
        prisma.quizAttempt.count({ where: { user_id: userId, passed: true } }),
        prisma.challengeAttempt.count({ where: { user_id: userId, status: "PASSED" } }),
      ]);

    const totalXP = pointsAgg._sum.points || 0;
    const levelInfo = getLevelInfo(totalXP);

    res.json({
      success: true,
      data: {
        totalXP,
        levelInfo,
        levelTiers: LEVEL_TIERS,
        streak: user?.streak_count || 0,
        lastActive: user?.last_active,
        badgesCount,
        rank: userRank?.rank || "Unranked",
        weeklyXP: userRank?.weekly_xp || 0,
        monthlyXP: userRank?.monthly_xp || 0,
        stats: {
          completedModules,
          completedQuizzes,
          completedChallenges,
        },
      },
    });
  } catch (error) {
    next(error);
  }
});

// Get all badges with unlock status
router.get("/badges", requireAuth, async (req, res, next) => {
  try {
    const userId = req.user.user_id;

    const allBadges = await prisma.badge.findMany({
      orderBy: { points_required: "asc" },
    });

    const userBadges = await prisma.userBadge.findMany({
      where: { user_id: userId },
    });

    const earnedMap = new Map();
    userBadges.forEach((ub) => earnedMap.set(ub.badge_id, ub.earned_at));

    const enriched = allBadges.map((b) => ({
      ...b,
      is_unlocked: earnedMap.has(b.badge_id),
      earned_at: earnedMap.get(b.badge_id) || null,
    }));

    res.json({
      success: true,
      data: enriched,
    });
  } catch (error) {
    next(error);
  }
});

// Get points transaction ledger
router.get("/history", requireAuth, async (req, res, next) => {
  try {
    const userId = req.user.user_id;

    const pointsHistory = await prisma.userPoint.findMany({
      where: { user_id: userId },
      orderBy: { created_at: "desc" },
      take: 50,
    });

    res.json({
      success: true,
      data: pointsHistory,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;