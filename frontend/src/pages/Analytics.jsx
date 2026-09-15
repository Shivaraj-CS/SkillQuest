import React, { useState, useEffect } from "react";
import {
  BarChart3,
  TrendingUp,
  Sparkles,
  Award,
  CheckCircle2,
  BookOpen,
  HelpCircle,
  Terminal,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  AreaChart,
  Area,
} from "recharts";
import { api } from "../services/api";

export default function Analytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadAnalytics() {
      try {
        setLoading(true);
        const res = await api.getAnalytics();
        if (res.success) setData(res.data);
      } catch (err) {
        console.error("Failed to load analytics:", err);
      } finally {
        setLoading(false);
      }
    }
    loadAnalytics();
  }, []);

  if (loading || !data) {
    return (
      <div className="p-16 text-center text-slate-400">
        <Sparkles className="w-8 h-8 text-indigo-500 animate-spin mx-auto mb-3" />
        Generating performance analytics...
      </div>
    );
  }

  const {
    overallProgressPercent,
    completedModules,
    totalModules,
    courseStats,
    quizzes,
    challenges,
    weeklyXpTrend,
    skillDistribution,
  } = data;

  return (
    <div className="space-y-6 pb-16">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight flex items-center gap-2.5">
          <BarChart3 className="w-7 h-7 text-indigo-400" />
          Student Performance & Progress Analytics
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          Detailed metrics covering your learning curve, assessment accuracies, and skill distribution.
        </p>
      </div>

      {/* Top 4 KPI Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl">
          <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase mb-2">
            <span>Overall Completion</span>
            <BookOpen className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-3xl font-black text-white">{overallProgressPercent}%</div>
          <p className="text-[11px] text-slate-400 mt-1">
            {completedModules} of {totalModules} total modules
          </p>
        </div>

        <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl">
          <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase mb-2">
            <span>Quiz Accuracy</span>
            <HelpCircle className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-3xl font-black text-amber-400">
            {quizzes.accuracyPercent}%
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            {quizzes.passedCount} of {quizzes.totalAttempts} quizzes passed
          </p>
        </div>

        <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl">
          <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase mb-2">
            <span>Quests Solved</span>
            <Terminal className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-3xl font-black text-purple-400">
            {challenges.passedCount}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            {challenges.totalAttempts} total submissions
          </p>
        </div>

        <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl">
          <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase mb-2">
            <span>Active Courses</span>
            <Award className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-3xl font-black text-emerald-400">
            {courseStats.length}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Curricula in progress</p>
        </div>
      </div>

      {/* Visual Chart: Weekly XP Trend */}
      <div className="p-6 bg-slate-900 border border-slate-800 rounded-3xl space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-indigo-400" />
            7-Day XP Velocity Trend
          </h3>
          <span className="text-xs text-slate-400">Daily learning momentum</span>
        </div>

        <div className="h-64 w-full pt-4">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={weeklyXpTrend}>
              <defs>
                <linearGradient id="xpGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="day" stroke="#64748b" fontSize={12} tickLine={false} />
              <YAxis stroke="#64748b" fontSize={12} tickLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#0f172a",
                  borderColor: "#334155",
                  borderRadius: "12px",
                  fontSize: "12px",
                }}
              />
              <Area
                type="monotone"
                dataKey="xp"
                stroke="#6366f1"
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#xpGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bottom Grid: Course Completion Breakdown & Skill Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Course Progress Breakdown */}
        <div className="p-6 bg-slate-900 border border-slate-800 rounded-3xl space-y-4">
          <h3 className="text-base font-bold text-white">Course Completion Status</h3>
          <div className="space-y-4">
            {courseStats.map((c) => (
              <div key={c.course_id} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-200 truncate max-w-[240px]">{c.title}</span>
                  <span className="text-indigo-400 font-bold">{c.percentage}%</span>
                </div>
                <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-500 rounded-full transition-all duration-500"
                    style={{ width: `${c.percentage}%` }}
                  />
                </div>
                <div className="flex justify-between text-[10px] text-slate-500">
                  <span>{c.completedMods} of {c.totalMods} modules completed</span>
                  <span className="uppercase font-bold">{c.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Skill Mastery Breakdown */}
        <div className="p-6 bg-slate-900 border border-slate-800 rounded-3xl space-y-4">
          <h3 className="text-base font-bold text-white">Tracked Skills Proficiency</h3>
          <div className="space-y-3">
            {skillDistribution.map((s, idx) => (
              <div
                key={idx}
                className="p-3 bg-slate-950/60 border border-slate-800 rounded-xl flex items-center justify-between"
              >
                <div>
                  <h4 className="text-xs font-bold text-white">{s.skill}</h4>
                  <span className="text-[10px] font-semibold text-slate-400">
                    Tier: {s.level}
                  </span>
                </div>
                <div className="w-24 h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-purple-500 rounded-full"
                    style={{ width: `${s.score}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}