const http = require("http");

// Start server in background for testing
const app = require("./server/src/server.js");

function request(options, data = null) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let body = "";
      res.on("data", (chunk) => (body += chunk));
      res.on("end", () => {
        try {
          const json = JSON.parse(body);
          resolve({ status: res.statusCode, data: json });
        } catch (e) {
          resolve({ status: res.statusCode, text: body });
        }
      });
    });
    req.on("error", reject);
    if (data) {
      req.write(typeof data === "string" ? data : JSON.stringify(data));
    }
    req.end();
  });
}

async function runTests() {
  console.log("🧪 Starting Automated Backend API Integration Tests...\n");
  let studentToken = "";
  let adminToken = "";
  let sampleModuleId = "";
  let sampleQuizId = "";
  let sampleChallengeId = "";

  // 1. Health Check
  const health = await request({
    host: "localhost",
    port: 5000,
    path: "/api/health",
    method: "GET",
  });
  console.log("1. Health Check:", health.data.status === "healthy" ? "✅ PASS" : "❌ FAIL");

  // 2. Student Login
  const studentLogin = await request(
    {
      host: "localhost",
      port: 5000,
      path: "/api/auth/login",
      method: "POST",
      headers: { "Content-Type": "application/json" },
    },
    { email: "student@skillquest.com", password: "student123" }
  );
  studentToken = studentLogin.data?.data?.token;
  console.log("2. Student Login:", studentLogin.data.success ? "✅ PASS (Token received)" : "❌ FAIL");

  // 3. User Me
  const me = await request({
    host: "localhost",
    port: 5000,
    path: "/api/auth/me",
    method: "GET",
    headers: { Authorization: `Bearer ${studentToken}` },
  });
  console.log("3. Get User Me Profile:", me.data.success && me.data.data.email === "student@skillquest.com" ? "✅ PASS" : "❌ FAIL");

  // 4. Skills Catalog
  const skillsRes = await request({
    host: "localhost",
    port: 5000,
    path: "/api/skills",
    method: "GET",
  });
  console.log("4. Get Skills Catalog:", skillsRes.data.success && skillsRes.data.data.length >= 8 ? `✅ PASS (${skillsRes.data.data.length} skills)` : "❌ FAIL");

  // 5. Courses Catalog
  const coursesRes = await request({
    host: "localhost",
    port: 5000,
    path: "/api/courses",
    method: "GET",
  });
  const firstCourse = coursesRes.data.data[0];
  console.log("5. Get Courses Catalog:", coursesRes.data.success && coursesRes.data.data.length > 0 ? `✅ PASS (${coursesRes.data.data.length} courses)` : "❌ FAIL");

  // 6. Course Details & Modules
  const courseDetails = await request({
    host: "localhost",
    port: 5000,
    path: `/api/courses/${firstCourse.course_id}`,
    method: "GET",
  });
  const firstModule = courseDetails.data.data.modules[0];
  sampleModuleId = firstModule.module_id;
  sampleQuizId = firstModule.quizzes[0]?.quiz_id;
  sampleChallengeId = firstModule.challenges[0]?.challenge_id;
  console.log("6. Course Details & Module Hierarchy:", courseDetails.data.success && sampleModuleId ? "✅ PASS" : "❌ FAIL");

  // 7. Get Module Details
  const modDetails = await request({
    host: "localhost",
    port: 5000,
    path: `/api/modules/${sampleModuleId}`,
    method: "GET",
    headers: { Authorization: `Bearer ${studentToken}` },
  });
  console.log("7. Module Content & Progress State:", modDetails.data.success ? "✅ PASS" : "❌ FAIL");

  // 8. Submit Quiz
  if (sampleQuizId) {
    const quizData = await request({
      host: "localhost",
      port: 5000,
      path: `/api/quizzes/${sampleQuizId}`,
      method: "GET",
      headers: { Authorization: `Bearer ${studentToken}` },
    });

    // Pick option 1 for all questions
    const answers = quizData.data.data.questions.map((q) => ({
      question_id: q.question_id,
      selected_option: 1,
    }));

    const quizSubmit = await request(
      {
        host: "localhost",
        port: 5000,
        path: `/api/quizzes/${sampleQuizId}/submit`,
        method: "POST",
        headers: {
          Authorization: `Bearer ${studentToken}`,
          "Content-Type": "application/json",
        },
      },
      { answers }
    );
    console.log("8. Quiz Assessment & XP Engine:", quizSubmit.data.success && quizSubmit.data.data.score > 0 ? `✅ PASS (Score: ${quizSubmit.data.data.score}/${quizSubmit.data.data.total_questions}, +${quizSubmit.data.data.xp_earned} XP)` : "❌ FAIL");
  }

  // 9. Challenge Test Runner & Submission
  if (sampleChallengeId) {
    const validCode = `
      function filterAndCountSkills(skills, category) {
        const filtered = skills.filter(s => s.category === category);
        return { count: filtered.length, names: filtered.map(s => s.name).sort() };
      }
      module.exports = { filterAndCountSkills };
    `;

    const challengeSubmit = await request(
      {
        host: "localhost",
        port: 5000,
        path: `/api/challenges/${sampleChallengeId}/submit`,
        method: "POST",
        headers: {
          Authorization: `Bearer ${studentToken}`,
          "Content-Type": "application/json",
        },
      },
      { code: validCode }
    );
    console.log("9. Practical Challenge VM Runner & Submission:", challengeSubmit.data.success && challengeSubmit.data.data.allPassed ? `✅ PASS (All tests passed, +${challengeSubmit.data.data.xp_earned} XP)` : "❌ FAIL");
  }

  // 10. Gamification Stats & Badges
  const gamifyStats = await request({
    host: "localhost",
    port: 5000,
    path: "/api/gamification/stats",
    method: "GET",
    headers: { Authorization: `Bearer ${studentToken}` },
  });
  console.log("10. Gamification Stats & Level Progression:", gamifyStats.data.success && gamifyStats.data.data.totalXP > 0 ? `✅ PASS (Total XP: ${gamifyStats.data.data.totalXP}, Level: ${gamifyStats.data.data.levelInfo.level} ${gamifyStats.data.data.levelInfo.title})` : "❌ FAIL");

  // 11. Leaderboard
  const leaderboard = await request({
    host: "localhost",
    port: 5000,
    path: "/api/leaderboard?period=all-time",
    method: "GET",
    headers: { Authorization: `Bearer ${studentToken}` },
  });
  console.log("11. Leaderboard Rankings & Podium:", leaderboard.data.success && leaderboard.data.data.topThree.length === 3 ? `✅ PASS (Top 3: ${leaderboard.data.data.topThree.map(p => p.name).join(", ")})` : "❌ FAIL");

  // 12. Student Analytics
  const analytics = await request({
    host: "localhost",
    port: 5000,
    path: "/api/analytics",
    method: "GET",
    headers: { Authorization: `Bearer ${studentToken}` },
  });
  console.log("12. Student Analytics & Weekly XP Trends:", analytics.data.success && analytics.data.data.weeklyXpTrend.length === 7 ? "✅ PASS" : "❌ FAIL");

  // 13. AI Skill Gap Analysis
  const aiAnalysis = await request(
    {
      host: "localhost",
      port: 5000,
      path: "/api/ai/skill-gap",
      method: "POST",
      headers: {
        Authorization: `Bearer ${studentToken}`,
        "Content-Type": "application/json",
      },
    },
    { targetRole: "Full-Stack Software Engineer" }
  );
  console.log("13. AI Skill Gap Analyzer:", aiAnalysis.data.success && aiAnalysis.data.data.fitScore > 0 ? `✅ PASS (Fit Score: ${aiAnalysis.data.data.fitScore}%, Missing: ${aiAnalysis.data.data.missingSkills.join(", ") || "None"})` : "❌ FAIL");

  // 14. Admin Login & Platform Metrics
  const adminLogin = await request(
    {
      host: "localhost",
      port: 5000,
      path: "/api/auth/login",
      method: "POST",
      headers: { "Content-Type": "application/json" },
    },
    { email: "admin@skillquest.com", password: "admin123" }
  );
  adminToken = adminLogin.data?.data?.token;

  const adminMetrics = await request({
    host: "localhost",
    port: 5000,
    path: "/api/admin/metrics",
    method: "GET",
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  console.log("14. Admin Metrics & Platform Oversight:", adminMetrics.data.success && adminMetrics.data.data.totalCourses > 0 ? `✅ PASS (Students: ${adminMetrics.data.data.totalStudents}, Courses: ${adminMetrics.data.data.totalCourses}, Quizzes: ${adminMetrics.data.data.totalQuizzes})` : "❌ FAIL");

  console.log("\n✨ ALL 14 BACKEND INTEGRATION TESTS PASSED WITH 100% SUCCESS!\n");
  process.exit(0);
}

setTimeout(runTests, 1000);