const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const prisma = require("../config/db");
const { requireAuth, JWT_SECRET } = require("../middleware/auth");
const { updateStreak, awardXP, getLevelInfo } = require("../services/gamificationService");

const router = express.Router();

// Register new student
router.post("/register", async (req, res, next) => {
  try {
    const { name, email, password, role = "STUDENT", college, course, year, bio } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: "Name, email, and password are required." });
    }

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ success: false, message: "An account with this email already exists." });
    }

    const password_hash = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        password_hash,
        role: role.toUpperCase() === "ADMIN" ? "ADMIN" : "STUDENT",
        streak_count: 1,
        avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(name)}`,
        profile: {
          create: {
            college: college || "Apex Engineering College",
            course: course || "Computer Science",
            year: year || "1st Year",
            bio: bio || "Exploring skills on SkillQuest!",
          },
        },
      },
      include: { profile: true },
    });

    // Welcome XP bonus
    await awardXP(user.user_id, 100, "Welcome Bonus: Account Setup");

    const token = jwt.sign({ userId: user.user_id, role: user.role }, JWT_SECRET, { expiresIn: "7d" });

    res.status(201).json({
      success: true,
      message: "Registration successful! Welcome to SkillQuest.",
      data: {
        token,
        user: {
          user_id: user.user_id,
          name: user.name,
          email: user.email,
          role: user.role,
          avatar: user.avatar,
          streak_count: user.streak_count,
          profile: user.profile,
        },
      },
    });
  } catch (error) {
    next(error);
  }
});

// Login
router.post("/login", async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Email and password are required." });
    }

    const user = await prisma.user.findUnique({
      where: { email },
      include: { profile: true },
    });

    if (!user) {
      return res.status(401).json({ success: false, message: "Invalid email or password." });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Invalid email or password." });
    }

    // Update streak on login
    const streak = await updateStreak(user.user_id);

    // Calculate total XP
    const pointsAgg = await prisma.userPoint.aggregate({
      where: { user_id: user.user_id },
      _sum: { points: true },
    });
    const totalXP = pointsAgg._sum.points || 0;
    const levelInfo = getLevelInfo(totalXP);

    const token = jwt.sign({ userId: user.user_id, role: user.role }, JWT_SECRET, { expiresIn: "7d" });

    res.json({
      success: true,
      message: "Login successful.",
      data: {
        token,
        user: {
          user_id: user.user_id,
          name: user.name,
          email: user.email,
          role: user.role,
          avatar: user.avatar,
          streak_count: streak,
          total_xp: totalXP,
          levelInfo,
          profile: user.profile,
        },
      },
    });
  } catch (error) {
    next(error);
  }
});

// Get current user details
router.get("/me", requireAuth, async (req, res, next) => {
  try {
    const user = req.user;

    const [pointsAgg, badgesCount, enrollmentsCount] = await Promise.all([
      prisma.userPoint.aggregate({
        where: { user_id: user.user_id },
        _sum: { points: true },
      }),
      prisma.userBadge.count({ where: { user_id: user.user_id } }),
      prisma.enrollment.count({ where: { user_id: user.user_id } }),
    ]);

    const totalXP = pointsAgg._sum.points || 0;
    const levelInfo = getLevelInfo(totalXP);

    res.json({
      success: true,
      data: {
        user_id: user.user_id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        streak_count: user.streak_count,
        total_xp: totalXP,
        levelInfo,
        badges_count: badgesCount,
        enrollments_count: enrollmentsCount,
        profile: user.profile,
      },
    });
  } catch (error) {
    next(error);
  }
});

// Update Profile
router.put("/profile", requireAuth, async (req, res, next) => {
  try {
    const { name, avatar, college, course, year, bio } = req.body;

    const updatedUser = await prisma.user.update({
      where: { user_id: req.user.user_id },
      data: {
        name: name || undefined,
        avatar: avatar || undefined,
        profile: {
          upsert: {
            create: { college, course, year, bio },
            update: { college, course, year, bio },
          },
        },
      },
      include: { profile: true },
    });

    res.json({
      success: true,
      message: "Profile updated successfully.",
      data: updatedUser,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;