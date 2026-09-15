const express = require("express");
const prisma = require("../config/db");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

const CAREER_BENCHMARKS = {
  "Full-Stack Software Engineer": {
    requiredSkills: ["Web Development", "Database Systems", "Data Structures & Algorithms"],
    optionalSkills: ["Cloud Computing & DevOps", "Cybersecurity"],
    recommendedCoursesKeywords: ["Full-Stack", "PostgreSQL", "Data Structures"],
    description: "Builds modern web client architectures, robust REST APIs, and scalable relational databases.",
  },
  "Data Scientist & AI Engineer": {
    requiredSkills: ["Data Science & AI", "Data Structures & Algorithms", "Database Systems"],
    optionalSkills: ["Cloud Computing & DevOps"],
    recommendedCoursesKeywords: ["Data Science", "PostgreSQL"],
    description: "Analyzes high-dimensional data, trains machine learning models, and leverages deep predictive analytics.",
  },
  "DevOps & Cloud Architect": {
    requiredSkills: ["Cloud Computing & DevOps", "Cybersecurity", "Database Systems"],
    optionalSkills: ["Web Development"],
    recommendedCoursesKeywords: ["Docker", "PostgreSQL"],
    description: "Automates CI/CD pipelines, provisions containerized microservices, and ensures 99.99% cloud uptime.",
  },
  "UI/UX Product Designer": {
    requiredSkills: ["UI/UX Design", "Web Development"],
    optionalSkills: ["Professional & Soft Skills"],
    recommendedCoursesKeywords: ["Design Systems", "Full-Stack"],
    description: "Crafts intuitive digital interfaces, accessible user journeys, and cohesive design systems.",
  },
};

router.post("/skill-gap", requireAuth, async (req, res, next) => {
  try {
    const { targetRole = "Full-Stack Software Engineer" } = req.body;
    const userId = req.user.user_id;

    const benchmark = CAREER_BENCHMARKS[targetRole] || CAREER_BENCHMARKS["Full-Stack Software Engineer"];

    // Fetch student's tracked skills
    const userSkills = await prisma.userSkill.findMany({
      where: { user_id: userId },
      include: { skill: true },
    });
    const userSkillNames = new Set(userSkills.map((us) => us.skill.name));

    // Fetch student's completed modules count
    const completedProgress = await prisma.progress.count({
      where: { user_id: userId, status: "COMPLETED" },
    });

    const masteredSkills = [];
    const missingSkills = [];

    benchmark.requiredSkills.forEach((reqSkill) => {
      if (userSkillNames.has(reqSkill)) {
        masteredSkills.push(reqSkill);
      } else {
        missingSkills.push(reqSkill);
      }
    });

    const totalBenchmarkCount = benchmark.requiredSkills.length;
    const fitScore = Math.min(
      96,
      Math.max(25, Math.round((masteredSkills.length / totalBenchmarkCount) * 80 + Math.min(20, completedProgress * 4)))
    );

    // Recommend matching courses
    const allCourses = await prisma.course.findMany({
      include: { skill: true },
    });

    const recommendedCourses = allCourses.filter((c) =>
      missingSkills.includes(c.skill.name) ||
      benchmark.recommendedCoursesKeywords.some((kw) => c.title.toLowerCase().includes(kw.toLowerCase()))
    );

    res.json({
      success: true,
      data: {
        targetRole,
        roleDescription: benchmark.description,
        fitScore,
        masteredSkills,
        missingSkills,
        optionalSkills: benchmark.optionalSkills,
        recommendedCourses: recommendedCourses.slice(0, 4),
        nextAction: missingSkills.length > 0
          ? `Begin with '${missingSkills[0]}' to bridge your primary skill gap!`
          : "Your foundation is solid! Complete advanced practical challenges to achieve mastery.",
      },
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;