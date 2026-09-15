const BASE_URL = "/api";

async function request(endpoint, options = {}) {
  const token = localStorage.getItem("skillquest_token");

  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || `Request failed with status ${response.status}`);
  }

  return data;
}

export const api = {
  // Auth
  login: (email, password) =>
    request("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) }),
  register: (userData) =>
    request("/auth/register", { method: "POST", body: JSON.stringify(userData) }),
  getMe: () => request("/auth/me"),
  updateProfile: (data) =>
    request("/auth/profile", { method: "PUT", body: JSON.stringify(data) }),

  // Skills
  getSkills: () => request("/skills"),
  getMySkills: () => request("/skills/my-skills"),
  toggleSkill: (skillId, level) =>
    request(`/skills/${skillId}/toggle`, { method: "POST", body: JSON.stringify({ level }) }),

  // Courses
  getCourses: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/courses${query ? `?${query}` : ""}`);
  },
  getCourseDetails: (courseId) => request(`/courses/${courseId}`),
  enrollCourse: (courseId) =>
    request(`/courses/${courseId}/enroll`, { method: "POST" }),
  getEnrolledCourses: () => request("/courses/user/enrolled"),

  // Modules
  getModuleDetails: (moduleId) => request(`/modules/${moduleId}`),
  completeModule: (moduleId) =>
    request(`/modules/${moduleId}/complete`, { method: "POST" }),

  // Quizzes
  getQuizDetails: (quizId) => request(`/quizzes/${quizId}`),
  submitQuiz: (quizId, answers) =>
    request(`/quizzes/${quizId}/submit`, { method: "POST", body: JSON.stringify({ answers }) }),
  getQuizAttempts: () => request("/quizzes/user/attempts"),

  // Challenges
  getChallengeDetails: (challengeId) => request(`/challenges/${challengeId}`),
  runChallengeCode: (challengeId, code) =>
    request(`/challenges/${challengeId}/run`, { method: "POST", body: JSON.stringify({ code }) }),
  submitChallengeCode: (challengeId, code) =>
    request(`/challenges/${challengeId}/submit`, { method: "POST", body: JSON.stringify({ code }) }),

  // Gamification
  getGamificationStats: () => request("/gamification/stats"),
  getBadges: () => request("/gamification/badges"),
  getPointsHistory: () => request("/gamification/history"),

  // Leaderboard
  getLeaderboard: (period = "all-time") =>
    request(`/leaderboard?period=${period}`),

  // Analytics
  getAnalytics: () => request("/analytics"),

  // Admin
  getAdminMetrics: () => request("/admin/metrics"),
  getAdminUsers: () => request("/admin/users"),
  updateUserRole: (userId, role) =>
    request(`/admin/users/${userId}/role`, { method: "PATCH", body: JSON.stringify({ role }) }),
  deleteUser: (userId) =>
    request(`/admin/users/${userId}`, { method: "DELETE" }),
  createSkill: (data) =>
    request("/admin/skills", { method: "POST", body: JSON.stringify(data) }),
  deleteSkill: (skillId) =>
    request(`/admin/skills/${skillId}`, { method: "DELETE" }),
  createCourse: (data) =>
    request("/admin/courses", { method: "POST", body: JSON.stringify(data) }),
  deleteCourse: (courseId) =>
    request(`/admin/courses/${courseId}`, { method: "DELETE" }),
  createModule: (data) =>
    request("/admin/modules", { method: "POST", body: JSON.stringify(data) }),
  createQuiz: (data) =>
    request("/admin/quizzes", { method: "POST", body: JSON.stringify(data) }),
  createChallenge: (data) =>
    request("/admin/challenges", { method: "POST", body: JSON.stringify(data) }),

  // AI
  getSkillGapAnalysis: (targetRole) =>
    request("/ai/skill-gap", { method: "POST", body: JSON.stringify({ targetRole }) }),
};