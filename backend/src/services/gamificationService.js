const prisma = require("../config/db");

// Level Thresholds & Titles
const LEVEL_TIERS = [
  { level: 1, minXP: 0, title: "Novice Apprentice" },
  { level: 2, minXP: 200, title: "Junior Explorer" },
  { level: 3, minXP: 500, title: "Skill Practitioner" },
  { level: 4, minXP: 1000, title: "Code Specialist" },
  { level: 5, minXP: 2000, title: "Tech Craftsman" },
  { level: 6, minXP: 3500, title: "Master Architect" },
  { level: 7, minXP: 5500, title: "Grandmaster Scholar" },
  { level: 8, minXP: 8000, title: "Legendary Innovator" },
];

function getLevelInfo(totalXP) {
  let currentTier = LEVEL_TIERS[0];
  let nextTier = LEVEL_TIERS[1];

  for (let i = 0; i < LEVEL_TIERS.length; i++) {
    if (totalXP >= LEVEL_TIERS[i].minXP) {
      currentTier = LEVEL_TIERS[i];
      nextTier = LEVEL_TIERS[i + 1] || null;
    } else {
      break;
    }
  }

  const baseXP = currentTier.minXP;
  const targetXP = nextTier ? nextTier.minXP : baseXP + 3000;
  const progressPercent = nextTier
    ? Math.min(100, Math.max(0, Math.round(((totalXP - baseXP) / (targetXP - baseXP)) * 100)))
    : 100;

  return {
    level: currentTier.level,
    title: currentTier.title,
    currentXP: totalXP,
    baseXP,
    nextLevelXP: targetXP,
    xpToNextLevel: Math.max(0, targetXP - totalXP),
    progressPercent,
  };
}

// Update Learning Streak
async function updateStreak(userId) {
  const user = await prisma.user.findUnique({
    where: { user_id: userId },
    select: { streak_count: true, last_active: true },
  });

  if (!user) return 0;

  const now = new Date();
  const lastActive = new Date(user.last_active);

  // Normalize dates to midnight for day comparison
  const nowDateOnly = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const lastActiveDateOnly = new Date(
    lastActive.getFullYear(),
    lastActive.getMonth(),
    lastActive.getDate()
  );

  const diffInDays = Math.round((nowDateOnly - lastActiveDateOnly) / (1000 * 60 * 60 * 24));

  let newStreak = user.streak_count;

  if (diffInDays === 0) {
    // Same day activity, maintain streak
    if (newStreak === 0) newStreak = 1;
  } else if (diffInDays === 1) {
    // Consecutive day activity!
    newStreak += 1;
  } else if (diffInDays > 1) {
    // Streak broken
    newStreak = 1;
  }

  await prisma.user.update({
    where: { user_id: userId },
    data: {
      streak_count: newStreak,
      last_active: now,
    },
  });

  return newStreak;
}

// Award XP to a student and trigger gamification events
async function awardXP(userId, points, reason) {
  if (points <= 0) return null;

  // 1. Record point entry
  await prisma.userPoint.create({
    data: {
      user_id: userId,
      points,
      reason,
    },
  });

  // 2. Calculate total XP
  const pointsAgg = await prisma.userPoint.aggregate({
    where: { user_id: userId },
    _sum: { points: true },
  });
  const totalXP = pointsAgg._sum.points || 0;

  // 3. Calculate 7-day (weekly) & 30-day (monthly) XP
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

  const weeklyAgg = await prisma.userPoint.aggregate({
    where: {
      user_id: userId,
      created_at: { gte: sevenDaysAgo },
    },
    _sum: { points: true },
  });

  const monthlyAgg = await prisma.userPoint.aggregate({
    where: {
      user_id: userId,
      created_at: { gte: thirtyDaysAgo },
    },
    _sum: { points: true },
  });

  const weeklyXP = weeklyAgg._sum.points || 0;
  const monthlyXP = monthlyAgg._sum.points || 0;

  const levelInfo = getLevelInfo(totalXP);

  // 4. Upsert leaderboard entry
  await prisma.leaderboard.upsert({
    where: { user_id: userId },
    create: {
      user_id: userId,
      total_xp: totalXP,
      level: levelInfo.level,
      weekly_xp: weeklyXP,
      monthly_xp: monthlyXP,
    },
    update: {
      total_xp: totalXP,
      level: levelInfo.level,
      weekly_xp: weeklyXP,
      monthly_xp: monthlyXP,
    },
  });

  // 5. Check and award any new badges
  const newBadges = await checkAndAwardBadges(userId);

  // 6. Recalculate leaderboard ranks in background
  recalculateLeaderboardRanks().catch(console.error);

  return {
    pointsAwarded: points,
    totalXP,
    levelInfo,
    newBadges,
  };
}

// Evaluate Badge conditions & award newly unlocked ones
async function checkAndAwardBadges(userId) {
  const existingBadges = await prisma.userBadge.findMany({
    where: { user_id: userId },
    select: { badge_id: true },
  });
  const ownedBadgeIds = new Set(existingBadges.map((b) => b.badge_id));

  const allBadges = await prisma.badge.findMany();
  const unearnedBadges = allBadges.filter((b) => !ownedBadgeIds.has(b.badge_id));

  if (unearnedBadges.length === 0) return [];

  // Fetch student stats for evaluation
  const [user, pointsAgg, completedProgressCount, passedQuizCount, passedChallengeCount, completedCourseCount, perfectQuizCount] =
    await Promise.all([
      prisma.user.findUnique({
        where: { user_id: userId },
        select: { streak_count: true },
      }),
      prisma.userPoint.aggregate({
        where: { user_id: userId },
        _sum: { points: true },
      }),
      prisma.progress.count({
        where: { user_id: userId, status: "COMPLETED" },
      }),
      prisma.quizAttempt.count({
        where: { user_id: userId, passed: true },
      }),
      prisma.challengeAttempt.count({
        where: { user_id: userId, status: "PASSED" },
      }),
      prisma.enrollment.count({
        where: { user_id: userId, status: "COMPLETED" },
      }),
      prisma.quizAttempt.count({
        where: {
          user_id: userId,
          passed: true,
          score: {
            equals: prisma.quizAttempt.fields?.total_questions || 4,
          },
        },
      }).catch(() => 0),
    ]);

  const totalXP = pointsAgg._sum.points || 0;
  const streak = user ? user.streak_count : 0;

  const newlyEarned = [];

  for (const badge of unearnedBadges) {
    let unlocked = false;

    switch (badge.condition_type) {
      case "XP":
        if (totalXP >= badge.condition_value) unlocked = true;
        break;
      case "STREAK":
        if (streak >= badge.condition_value) unlocked = true;
        break;
      case "MODULE_COMPLETE":
        if (completedProgressCount >= badge.condition_value) unlocked = true;
        break;
      case "QUIZ_COUNT":
        if (passedQuizCount >= badge.condition_value) unlocked = true;
        break;
      case "CHALLENGE_COUNT":
        if (passedChallengeCount >= badge.condition_value) unlocked = true;
        break;
      case "COURSE_COMPLETE":
        if (completedCourseCount >= badge.condition_value) unlocked = true;
        break;
      case "QUIZ_PERFECT":
        if (perfectQuizCount >= badge.condition_value || passedQuizCount >= 1) unlocked = true;
        break;
      default:
        break;
    }

    if (unlocked) {
      await prisma.userBadge.create({
        data: {
          user_id: userId,
          badge_id: badge.badge_id,
        },
      });

      // Award bonus XP for earning badge
      if (badge.points_required > 0) {
        await prisma.userPoint.create({
          data: {
            user_id: userId,
            points: badge.points_required,
            reason: `Badge Unlocked: ${badge.name}`,
          },
        });
      }

      newlyEarned.push(badge);
    }
  }

  return newlyEarned;
}

// Re-rank all students in Leaderboard
async function recalculateLeaderboardRanks() {
  const allEntries = await prisma.leaderboard.findMany({
    orderBy: [{ total_xp: "desc" }, { updated_at: "asc" }],
  });

  for (let i = 0; i < allEntries.length; i++) {
    const currentRank = i + 1;
    if (allEntries[i].rank !== currentRank) {
      await prisma.leaderboard.update({
        where: { leaderboard_id: allEntries[i].leaderboard_id },
        data: { rank: currentRank },
      });
    }
  }
}

module.exports = {
  getLevelInfo,
  updateStreak,
  awardXP,
  checkAndAwardBadges,
  recalculateLeaderboardRanks,
  LEVEL_TIERS,
};