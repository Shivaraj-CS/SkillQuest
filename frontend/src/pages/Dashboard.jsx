import React, { useState, useEffect } from "react";
import {
  Sparkles,
  Flame,
  Award,
  BookOpen,
  ArrowRight,
  CheckCircle2,
  Clock,
  Play,
  TrendingUp,
  Target,
  Zap,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";

export default function Dashboard({ onNavigate, onSelectCourse, onSelectModule }) {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [badges, setBadges] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDashboardData() {
      try {
        setLoading(true);
        const [statsRes, enrolledRes, badgesRes] = await Promise.all([
          api.getGamificationStats(),
          api.getEnrolledCourses(),
          api.getBadges(),
        ]);

        if (statsRes.success) setStats(statsRes.data);
        if (enrolledRes.success) setEnrolledCourses(enrolledRes.data);
        if (badgesRes.success) {
          // Unlocked badges first
          const unlocked = badgesRes.data.filter((b) => b.is_unlocked);
          setBadges(unlocked.slice(0, 4));
        }
      } catch (err) {
        console.error("Error loading dashboard data:", err);
      } finally {
        setLoading(false);
      }
    }
    loadDashboardData();
  }, []);

  const levelInfo = stats?.levelInfo || user?.levelInfo || {
    level: 1,
    title: "Novice Explorer",
    progressPercent: 20,
    currentXP: 100,
    nextLevelXP: 200,
    xpToNextLevel: 100,
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-900 via-indigo-950 to-slate-900 border border-indigo-500/20 p-6 sm:p-8">
        <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 text-xs font-bold mb-3">
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              <span>Streak Bonus Active: {user?.streak_count || 1} Days Unbroken!</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Welcome back, {user?.name?.split(" ")[0] || "Student"}! ⚔️
            </h1>
            <p className="text-slate-300 text-sm mt-1 max-w-xl">
              You are currently ranked in the top percentile! Continue your learning quests to level up and unlock exclusive engineering badges.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => onNavigate("skills")}
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold rounded-xl shadow-lg shadow-indigo-600/30 transition flex items-center gap-2"
            >
              <Target className="w-4 h-4" />
              Explore Skills
            </button>
            <button
              onClick={() => onNavigate("leaderboard")}
              className="px-4 py-2.5 bg-slate-800/80 hover:bg-slate-800 text-slate-200 text-sm font-bold rounded-xl border border-slate-700 transition flex items-center gap-2"
            >
              <TrendingUp className="w-4 h-4 text-amber-400" />
              Leaderboard
            </button>
          </div>
        </div>
      </div>

      {/* Top Gamified Metric KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total XP Card */}
        <div className="p-5 bg-slate-900/90 border border-slate-800 rounded-2xl relative overflow-hidden group hover:border-amber-500/40 transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Total XP</span>
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-3xl font-black text-white">{stats?.totalXP || user?.total_xp || 0}</span>
            <span className="text-xs text-amber-400 font-semibold ml-1.5">XP</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            Earned across quizzes, quests & courses
          </p>
        </div>

        {/* Current Level Card */}
        <div className="p-5 bg-slate-900/90 border border-slate-800 rounded-2xl relative overflow-hidden group hover:border-indigo-500/40 transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Current Level</span>
            <div className="w-8 h-8 rounded-lg bg-indigo-500/10 text-indigo-400 flex items-center justify-center">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-white">Lvl {levelInfo.level}</span>
            <span className="text-xs font-bold text-indigo-400 truncate">{levelInfo.title}</span>
          </div>
          <div className="mt-2 w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all"
              style={{ width: `${levelInfo.progressPercent}%` }}
            />
          </div>
          <div className="mt-1 flex justify-between text-[10px] text-slate-400">
            <span>{levelInfo.progressPercent}%</span>
            <span>{levelInfo.xpToNextLevel} XP to Lvl {levelInfo.level + 1}</span>
          </div>
        </div>

        {/* Learning Streak Card */}
        <div className="p-5 bg-slate-900/90 border border-slate-800 rounded-2xl relative overflow-hidden group hover:border-amber-500/40 transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Learning Streak</span>
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center">
              <Flame className="w-4 h-4 fill-amber-400" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-3xl font-black text-white">{stats?.streak || user?.streak_count || 1}</span>
            <span className="text-xs text-slate-300 font-semibold ml-1.5">Days in a row</span>
          </div>
          <p className="text-[11px] text-emerald-400 mt-1 font-semibold flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> Log in tomorrow for +50 XP
          </p>
        </div>

        {/* Enrolled Courses Card */}
        <div className="p-5 bg-slate-900/90 border border-slate-800 rounded-2xl relative overflow-hidden group hover:border-purple-500/40 transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Enrolled Courses</span>
            <div className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-400 flex items-center justify-center">
              <BookOpen className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-3xl font-black text-white">{enrolledCourses.length}</span>
            <span className="text-xs text-slate-400 font-semibold ml-1.5">Active</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            {stats?.stats?.completedModules || 0} modules completed
          </p>
        </div>
      </div>

      {/* Main Content Grid: Continue Learning + Badges */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Continue Learning Active Courses */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-black text-white tracking-tight flex items-center gap-2">
              <Play className="w-4 h-4 text-indigo-400 fill-indigo-400" />
              Continue Learning
            </h3>
            <button
              onClick={() => onNavigate("courses")}
              className="text-xs font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
            >
              View All Courses <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {enrolledCourses.length === 0 ? (
            <div className="p-8 text-center bg-slate-900/60 border border-slate-800 rounded-2xl">
              <BookOpen className="w-10 h-10 text-slate-600 mx-auto mb-3" />
              <h4 className="text-base font-bold text-white">No active courses yet</h4>
              <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                Explore our catalog of certified courses and enroll to begin earning XP and unlocking achievements!
              </p>
              <button
                onClick={() => onNavigate("courses")}
                className="mt-4 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl transition"
              >
                Browse Catalog
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {enrolledCourses.map((enr) => (
                <div
                  key={enr.enrollment_id}
                  className="p-5 bg-slate-900/90 border border-slate-800 hover:border-slate-700 rounded-2xl transition group flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4">
                    <img
                      src={enr.course.thumbnail || "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=150"}
                      alt={enr.course.title}
                      className="w-16 h-16 rounded-xl object-cover shrink-0 border border-slate-800"
                    />
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded">
                        {enr.course.skill?.name || "Engineering"}
                      </span>
                      <h4 className="text-base font-bold text-white group-hover:text-indigo-400 transition mt-1">
                        {enr.course.title}
                      </h4>
                      <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-3">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" /> {enr.course.duration}
                        </span>
                        <span>•</span>
                        <span>{enr.completedModules} of {enr.totalModules} modules</span>
                      </p>
                    </div>
                  </div>

                  <div className="w-full sm:w-48 shrink-0 flex flex-col items-end gap-2">
                    <div className="w-full flex items-center justify-between text-xs font-bold">
                      <span className="text-slate-400 text-[11px]">Progress</span>
                      <span className="text-indigo-400">{enr.progressPercent}%</span>
                    </div>
                    <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-indigo-500 rounded-full transition-all duration-500"
                        style={{ width: `${enr.progressPercent}%` }}
                      />
                    </div>
                    <button
                      onClick={() => {
                        if (enr.nextModule) {
                          onSelectModule(enr.nextModule.module_id);
                          onNavigate("classroom");
                        } else {
                          onSelectCourse(enr.course.course_id);
                          onNavigate("courses");
                        }
                      }}
                      className="w-full py-1.5 px-3 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-lg transition text-center mt-1"
                    >
                      Resume Lesson
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Col: Recent Badges & Quick Quests */}
        <div className="space-y-6">
          {/* Recent Badges */}
          <div className="p-5 bg-slate-900/90 border border-slate-800 rounded-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Award className="w-4 h-4 text-purple-400" />
                Unlocked Badges
              </h3>
              <button
                onClick={() => onNavigate("achievements")}
                className="text-xs font-bold text-purple-400 hover:text-purple-300"
              >
                All Badges
              </button>
            </div>

            {badges.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-4">
                Complete modules and quizzes to earn your first badge!
              </p>
            ) : (
              <div className="space-y-3">
                {badges.map((b) => (
                  <div
                    key={b.badge_id}
                    className="p-3 bg-slate-950/60 border border-slate-800/80 rounded-xl flex items-center gap-3"
                  >
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-600/30 to-indigo-600/30 border border-purple-500/30 flex items-center justify-center text-purple-300 shrink-0">
                      <Award className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h5 className="text-xs font-bold text-white truncate">{b.name}</h5>
                      <p className="text-[11px] text-slate-400 truncate">{b.description}</p>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 bg-amber-500/20 text-amber-300 rounded shrink-0">
                      +{b.points_required} XP
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Practice Banner */}
          <div className="p-5 bg-gradient-to-br from-purple-950/70 to-indigo-950/70 border border-purple-500/30 rounded-2xl text-center">
            <Sparkles className="w-8 h-8 text-amber-400 mx-auto mb-2" />
            <h4 className="text-base font-bold text-white">Daily Coding Challenge</h4>
            <p className="text-xs text-slate-300 mt-1 mb-4">
              Solve algorithm challenges and practical test cases to boost your rank on the leaderboard!
            </p>
            <button
              onClick={() => onNavigate("challenges")}
              className="w-full py-2.5 px-4 bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-purple-600/30 transition"
            >
              Launch Practical Quest
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}