import React, { useState, useEffect } from "react";
import {
  ShieldAlert,
  Users,
  BookOpen,
  HelpCircle,
  Terminal,
  Sparkles,
  Plus,
  Trash2,
  CheckCircle2,
  TrendingUp,
  Activity,
  Layers,
} from "lucide-react";
import { api } from "../services/api";

export default function AdminDashboard() {
  const [metrics, setMetrics] = useState(null);
  const [users, setUsers] = useState([]);
  const [skills, setSkills] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview"); // 'overview', 'users', 'courses', 'quizzes'

  // Modal / Form States
  const [showCourseModal, setShowCourseModal] = useState(false);
  const [courseForm, setCourseForm] = useState({
    skill_id: "",
    title: "",
    description: "",
    level: "BEGINNER",
    duration: "15 Hours",
    instructor: "SkillQuest Faculty",
  });

  const [showQuizModal, setShowQuizModal] = useState(false);
  const [quizForm, setQuizForm] = useState({
    module_id: "",
    title: "",
    time_limit: 300,
    xp_reward: 100,
    questions: [
      {
        question_text: "What is the primary role of an index in a relational database?",
        options: ["Store encrypted files", "Accelerate query lookups", "Generate CSS styles", "Clean disk cache"],
        correct_option: 1,
        explanation: "Indexes provide ordered lookup structures like B-Trees to avoid expensive full-table sequential scans.",
      },
    ],
  });

  useEffect(() => {
    loadAdminData();
  }, []);

  async function loadAdminData() {
    try {
      setLoading(true);
      const [mRes, uRes, sRes, cRes] = await Promise.all([
        api.getAdminMetrics(),
        api.getAdminUsers(),
        api.getSkills(),
        api.getCourses(),
      ]);

      if (mRes.success) setMetrics(mRes.data);
      if (uRes.success) setUsers(uRes.data);
      if (sRes.success) {
        setSkills(sRes.data);
        if (sRes.data.length > 0) {
          setCourseForm((prev) => ({ ...prev, skill_id: sRes.data[0].skill_id }));
        }
      }
      if (cRes.success) {
        setCourses(cRes.data);
        if (cRes.data.length > 0 && cRes.data[0].modules?.length > 0) {
          setQuizForm((prev) => ({ ...prev, module_id: cRes.data[0].modules[0].module_id }));
        }
      }
    } catch (err) {
      console.error("Admin data loading failed:", err);
    } finally {
      setLoading(false);
    }
  }

  const handleRoleToggle = async (userId, currentRole) => {
    try {
      const newRole = currentRole === "ADMIN" ? "STUDENT" : "ADMIN";
      const res = await api.updateUserRole(userId, newRole);
      if (res.success) {
        setUsers((prev) =>
          prev.map((u) => (u.user_id === userId ? { ...u, role: newRole } : u))
        );
      }
    } catch (e) {
      console.error("Role update failed:", e);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    try {
      const res = await api.deleteUser(userId);
      if (res.success) {
        setUsers((prev) => prev.filter((u) => u.user_id !== userId));
      }
    } catch (e) {
      alert(e.message || "Failed to delete user");
    }
  };

  const handleCreateCourse = async (e) => {
    e.preventDefault();
    try {
      const res = await api.createCourse(courseForm);
      if (res.success) {
        setShowCourseModal(false);
        loadAdminData();
      }
    } catch (e) {
      alert(e.message || "Failed to create course");
    }
  };

  const handleCreateQuiz = async (e) => {
    e.preventDefault();
    try {
      const res = await api.createQuiz(quizForm);
      if (res.success) {
        setShowQuizModal(false);
        alert("Quiz created successfully!");
        loadAdminData();
      }
    } catch (e) {
      alert(e.message || "Failed to create quiz");
    }
  };

  if (loading || !metrics) {
    return (
      <div className="p-16 text-center text-slate-400">
        <Sparkles className="w-8 h-8 text-rose-500 animate-spin mx-auto mb-3" />
        Loading administrative console...
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/20 text-rose-300 text-xs font-bold mb-2">
            <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
            Administrative Portal
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            SkillQuest Platform Oversight & Management
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Manage users, courses, learning modules, assessments, and monitor platform metrics.
          </p>
        </div>

        {/* Tab Controls */}
        <div className="flex items-center gap-1 bg-slate-900 border border-slate-800 p-1 rounded-xl">
          {[
            { id: "overview", label: "Overview" },
            { id: "users", label: "Users" },
            { id: "courses", label: "Curricula" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition ${
                activeTab === tab.id
                  ? "bg-rose-600 text-white shadow"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {activeTab === "overview" && (
        <div className="space-y-6">
          {/* Top Platform KPIs */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl">
              <span className="text-[10px] font-bold text-slate-400 uppercase">Total Students</span>
              <div className="text-2xl font-black text-white mt-1">{metrics.totalStudents}</div>
            </div>
            <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl">
              <span className="text-[10px] font-bold text-slate-400 uppercase">Courses</span>
              <div className="text-2xl font-black text-indigo-400 mt-1">{metrics.totalCourses}</div>
            </div>
            <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl">
              <span className="text-[10px] font-bold text-slate-400 uppercase">Modules</span>
              <div className="text-2xl font-black text-purple-400 mt-1">{metrics.totalModules}</div>
            </div>
            <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl">
              <span className="text-[10px] font-bold text-slate-400 uppercase">Quizzes</span>
              <div className="text-2xl font-black text-amber-400 mt-1">{metrics.totalQuizzes}</div>
            </div>
            <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl">
              <span className="text-[10px] font-bold text-slate-400 uppercase">Coding Quests</span>
              <div className="text-2xl font-black text-emerald-400 mt-1">{metrics.totalChallenges}</div>
            </div>
            <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl">
              <span className="text-[10px] font-bold text-slate-400 uppercase">XP Distributed</span>
              <div className="text-xl font-black text-amber-300 mt-1">{metrics.totalXpDistributed}</div>
            </div>
          </div>

          {/* Popular Skills & Activity Log */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Popular Skills */}
            <div className="p-6 bg-slate-900 border border-slate-800 rounded-3xl space-y-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-indigo-400" />
                Most Popular Student Skills
              </h3>
              <div className="space-y-3">
                {metrics.popularSkills.map((sk) => (
                  <div
                    key={sk.id}
                    className="p-3 bg-slate-950/60 border border-slate-800 rounded-xl flex items-center justify-between text-xs"
                  >
                    <div>
                      <h4 className="font-bold text-white">{sk.name}</h4>
                      <span className="text-[10px] text-slate-500">{sk.category}</span>
                    </div>
                    <div className="text-right font-bold text-indigo-400">
                      {sk.studentsCount} Students Enrolled
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Live Activity Stream */}
            <div className="p-6 bg-slate-900 border border-slate-800 rounded-3xl space-y-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Activity className="w-4 h-4 text-emerald-400" />
                Live Student Activity Feed
              </h3>
              <div className="space-y-2.5 max-h-72 overflow-y-auto">
                {metrics.recentActivity.map((act) => (
                  <div
                    key={act.point_id}
                    className="p-3 bg-slate-950/60 border border-slate-800 rounded-xl flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2.5">
                      <img
                        src={act.user?.avatar || "https://api.dicebear.com/7.x/bottts/svg?seed=Alex"}
                        alt="Avatar"
                        className="w-7 h-7 rounded-lg object-cover"
                      />
                      <div>
                        <span className="font-bold text-white">{act.user?.name}</span>
                        <p className="text-[11px] text-slate-400">{act.reason}</p>
                      </div>
                    </div>
                    <span className="font-bold text-amber-400 text-xs bg-amber-500/10 px-2 py-0.5 rounded">
                      +{act.points} XP
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === "users" && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden">
          <div className="p-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
            <h3 className="text-sm font-bold text-white">Registered Platform Users ({users.length})</h3>
          </div>
          <div className="divide-y divide-slate-800/60">
            {users.map((u) => (
              <div
                key={u.user_id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={u.avatar || "https://api.dicebear.com/7.x/bottts/svg?seed=U"}
                    alt={u.name}
                    className="w-9 h-9 rounded-xl object-cover bg-slate-800"
                  />
                  <div>
                    <h4 className="font-bold text-white flex items-center gap-2">
                      {u.name}
                      <span
                        className={`text-[9px] uppercase px-1.5 py-0.5 rounded font-extrabold ${
                          u.role === "ADMIN"
                            ? "bg-rose-500/20 text-rose-300"
                            : "bg-indigo-500/20 text-indigo-300"
                        }`}
                      >
                        {u.role}
                      </span>
                    </h4>
                    <p className="text-[11px] text-slate-400">{u.email}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-amber-400 font-bold">
                    {u.leaderboard_entry?.total_xp || 0} XP
                  </span>
                  <button
                    onClick={() => handleRoleToggle(u.user_id, u.role)}
                    className="py-1 px-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-[11px] font-bold"
                  >
                    Toggle {u.role === "ADMIN" ? "to Student" : "to Admin"}
                  </button>
                  <button
                    onClick={() => handleDeleteUser(u.user_id)}
                    className="p-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 rounded-lg transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "courses" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white">Courses & Curricula Management</h3>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowCourseModal(true)}
                className="py-2 px-3.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-md shadow-indigo-600/30 transition"
              >
                <Plus className="w-4 h-4" /> Add Course
              </button>
              <button
                onClick={() => setShowQuizModal(true)}
                className="py-2 px-3.5 bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-md shadow-amber-600/30 transition"
              >
                <Plus className="w-4 h-4" /> Add Quiz
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {courses.map((c) => (
              <div
                key={c.course_id}
                className="p-5 bg-slate-900 border border-slate-800 rounded-2xl flex flex-col justify-between"
              >
                <div>
                  <span className="text-[10px] font-bold uppercase text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded">
                    {c.skill?.name}
                  </span>
                  <h4 className="text-base font-bold text-white mt-1">{c.title}</h4>
                  <p className="text-xs text-slate-400 mt-1 line-clamp-2">{c.description}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
                  <span>{c.modules?.length || 0} Modules</span>
                  <span>{c.duration}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modal: Create Course */}
      {showCourseModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-lg p-6 bg-slate-900 border border-slate-800 rounded-3xl space-y-4">
            <h3 className="text-lg font-bold text-white">Create New Certified Course</h3>
            <form onSubmit={handleCreateCourse} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-400 mb-1">Target Skill</label>
                <select
                  value={courseForm.skill_id}
                  onChange={(e) => setCourseForm({ ...courseForm, skill_id: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white"
                >
                  {skills.map((s) => (
                    <option key={s.skill_id} value={s.skill_id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-bold text-slate-400 mb-1">Course Title</label>
                <input
                  type="text"
                  required
                  value={courseForm.title}
                  onChange={(e) => setCourseForm({ ...courseForm, title: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-400 mb-1">Description</label>
                <textarea
                  rows={3}
                  required
                  value={courseForm.description}
                  onChange={(e) => setCourseForm({ ...courseForm, description: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-400 mb-1">Difficulty Level</label>
                  <select
                    value={courseForm.level}
                    onChange={(e) => setCourseForm({ ...courseForm, level: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white"
                  >
                    <option>BEGINNER</option>
                    <option>INTERMEDIATE</option>
                    <option>ADVANCED</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-400 mb-1">Estimated Duration</label>
                  <input
                    type="text"
                    value={courseForm.duration}
                    onChange={(e) => setCourseForm({ ...courseForm, duration: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowCourseModal(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold shadow"
                >
                  Publish Course
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Create Quiz */}
      {showQuizModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-lg p-6 bg-slate-900 border border-slate-800 rounded-3xl space-y-4">
            <h3 className="text-lg font-bold text-white">Create Module Quiz</h3>
            <form onSubmit={handleCreateQuiz} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-400 mb-1">Quiz Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. SQL Indexing Mastery"
                  value={quizForm.title}
                  onChange={(e) => setQuizForm({ ...quizForm, title: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-400 mb-1">Time Limit (Seconds)</label>
                  <input
                    type="number"
                    value={quizForm.time_limit}
                    onChange={(e) => setQuizForm({ ...quizForm, time_limit: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-400 mb-1">XP Reward</label>
                  <input
                    type="number"
                    value={quizForm.xp_reward}
                    onChange={(e) => setQuizForm({ ...quizForm, xp_reward: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowQuizModal(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-xl font-bold shadow"
                >
                  Save Quiz
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}