const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../.env") });
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const helmet = require("helmet");

const errorHandler = require("./middleware/errorHandler");

// Route imports
const authRoutes = require("./routes/auth.routes");
const skillsRoutes = require("./routes/skills.routes");
const coursesRoutes = require("./routes/courses.routes");
const modulesRoutes = require("./routes/modules.routes");
const quizzesRoutes = require("./routes/quizzes.routes");
const challengesRoutes = require("./routes/challenges.routes");
const gamificationRoutes = require("./routes/gamification.routes");
const leaderboardRoutes = require("./routes/leaderboard.routes");
const analyticsRoutes = require("./routes/analytics.routes");
const adminRoutes = require("./routes/admin.routes");
const aiRoutes = require("./routes/ai.routes");

const app = express();
const PORT = process.env.PORT || 5000;

// Security & utility middlewares
app.use(helmet({ contentSecurityPolicy: false }));
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
if (process.env.NODE_ENV !== "test") {
  app.use(morgan("dev"));
}

// Health Check
app.get("/api/health", (req, res) => {
  res.json({
    status: "healthy",
    platform: "SkillQuest API",
    version: "1.0.0",
    timestamp: new Date(),
  });
});

// Mount Routes
app.use("/api/auth", authRoutes);
app.use("/api/skills", skillsRoutes);
app.use("/api/courses", coursesRoutes);
app.use("/api/modules", modulesRoutes);
app.use("/api/quizzes", quizzesRoutes);
app.use("/api/challenges", challengesRoutes);
app.use("/api/gamification", gamificationRoutes);
app.use("/api/leaderboard", leaderboardRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/ai", aiRoutes);

// Centralized error handler
app.use(errorHandler);

const server = app.listen(PORT, () => {
  console.log(`🚀 SkillQuest Server running at http://localhost:${PORT}`);
});

module.exports = { app, server };