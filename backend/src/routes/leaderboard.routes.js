const express = require("express");
const prisma = require("../config/db");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

router.get("/", requireAuth, async (req, res, next) => {
  try {
    const { period = "all-time" } = req.query;
    const currentUserId = req.user.user_id;

    let orderByClause = { total_xp: "desc" };
    if (period === "weekly") {
      orderByClause = { weekly_xp: "desc" };
    } else if (period === "monthly") {
      orderByClause = { monthly_xp: "desc" };
    }

    const entries = await prisma.leaderboard.findMany({
      orderBy: orderByClause,
      include: {
        user: {
          select: {
            user_id: true,
            name: true,
            avatar: true,
            streak_count: true,
            _count: { select: { badges: true } },
          },
        },
      },
      take: 50,
    });

    const formatted = entries.map((entry, idx) => {
      let xp = entry.total_xp;
      if (period === "weekly") xp = entry.weekly_xp;
      if (period === "monthly") xp = entry.monthly_xp;

      return {
        rank: idx + 1,
        user_id: entry.user_id,
        name: entry.user.name,
        avatar: entry.user.avatar,
        streak: entry.user.streak_count,
        level: entry.level,
        xp,
        total_xp: entry.total_xp,
        badges_count: entry.user._count.badges,
        is_current_user: entry.user_id === currentUserId,
      };
    });

    // Top 3 Podium
    const topThree = formatted.slice(0, 3);

    res.json({
      success: true,
      data: {
        period,
        topThree,
        rankings: formatted,
        currentUserEntry: formatted.find((e) => e.is_current_user) || null,
      },
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;