const express = require("express");
const prisma = require("../config/db");
const { requireAuth } = require("../middleware/auth");
const { awardXP } = require("../services/gamificationService");

const router = express.Router();

// List all skills with courses count & enrollment stats
router.get("/", async (req, res, next) => {
  try {
    const skills = await prisma.skill.findMany({
      include: {
        courses: {
          select: {
            course_id: true,
            title: true,
            level: true,
            duration: true,
            rating: true,
          },
        },
        _count: {
          select: { user_skills: true, courses: true },
        },
      },
      orderBy: { name: "asc" },
    });

    res.json({ success: true, data: skills });
  } catch (error) {
    next(error);
  }
});

// Get user selected skills
router.get("/my-skills", requireAuth, async (req, res, next) => {
  try {
    const userSkills = await prisma.userSkill.findMany({
      where: { user_id: req.user.user_id },
      include: { skill: true },
      orderBy: { created_at: "desc" },
    });

    res.json({ success: true, data: userSkills });
  } catch (error) {
    next(error);
  }
});

// Toggle student skill selection
router.post("/:skillId/toggle", requireAuth, async (req, res, next) => {
  try {
    const { skillId } = req.params;
    const { level = "BEGINNER" } = req.body;
    const userId = req.user.user_id;

    const existing = await prisma.userSkill.findUnique({
      where: {
        user_id_skill_id: {
          user_id: userId,
          skill_id: skillId,
        },
      },
    });

    let action;
    if (existing) {
      await prisma.userSkill.delete({
        where: { user_skill_id: existing.user_skill_id },
      });
      action = "REMOVED";
    } else {
      await prisma.userSkill.create({
        data: {
          user_id: userId,
          skill_id: skillId,
          level: level.toUpperCase(),
        },
      });
      action = "ADDED";
      // Small bonus XP for setting a skill goal!
      await awardXP(userId, 25, "Selected New Skill Goal");
    }

    res.json({
      success: true,
      message: `Skill ${action === "ADDED" ? "added to" : "removed from"} your profile.`,
      data: { action },
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;