import React, { useState, useEffect } from "react";
import {
  Sparkles,
  Target,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  BookOpen,
  BrainCircuit,
  Zap,
} from "lucide-react";
import { api } from "../services/api";

const ROLES = [
  "Full-Stack Software Engineer",
  "Data Scientist & AI Engineer",
  "DevOps & Cloud Architect",
  "UI/UX Product Designer",
];

export default function AISkillGap({ onSelectCourse, onNavigate }) {
  const [selectedRole, setSelectedRole] = useState(ROLES[0]);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function runAnalysis() {
      try {
        setLoading(true);
        const res = await api.getSkillGapAnalysis(selectedRole);
        if (res.success) setAnalysis(res.data);
      } catch (err) {
        console.error("AI Skill Gap error:", err);
      } finally {
        setLoading(false);
      }
    }
    runAnalysis();
  }, [selectedRole]);

  return (
    <div className="space-y-6 pb-16">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 text-xs font-bold mb-2">
          <BrainCircuit className="w-3.5 h-3.5 text-purple-400" />
          AI Skill-Gap Engine
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
          Personalized Career Benchmark & Skill-Gap Analysis
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          Select your target tech role. Our AI model compares your current competencies against industry benchmarks and prescribes a tailored roadmap.
        </p>
      </div>

      {/* Role Picker Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {ROLES.map((role) => (
          <button
            key={role}
            onClick={() => setSelectedRole(role)}
            className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition ${
              selectedRole === role
                ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/30"
                : "bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200"
            }`}
          >
            {role}
          </button>
        ))}
      </div>

      {loading || !analysis ? (
        <div className="p-16 text-center text-slate-400">
          <Sparkles className="w-8 h-8 text-indigo-500 animate-spin mx-auto mb-3" />
          Analyzing competency matrix & calculating fit score...
        </div>
      ) : (
        <div className="space-y-6">
          {/* Fit Score & Summary Card */}
          <div className="p-6 sm:p-8 bg-slate-900 border border-slate-800 rounded-3xl grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
            <div className="md:col-span-2 space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400">
                Target Benchmark
              </span>
              <h2 className="text-2xl font-black text-white">{analysis.targetRole}</h2>
              <p className="text-xs text-slate-300 leading-relaxed max-w-xl">
                {analysis.roleDescription}
              </p>

              <div className="pt-3 flex items-center gap-2 text-xs text-amber-300 font-semibold bg-amber-500/10 border border-amber-500/20 p-3 rounded-xl">
                <Zap className="w-4 h-4 shrink-0 text-amber-400" />
                <span>Next Recommended Step: {analysis.nextAction}</span>
              </div>
            </div>

            {/* Score Ring */}
            <div className="flex flex-col items-center justify-center p-6 bg-slate-950/80 border border-slate-800 rounded-2xl text-center">
              <div className="text-4xl font-black text-indigo-400">
                {analysis.fitScore}%
              </div>
              <span className="text-xs font-bold text-slate-300 mt-1">Role Match Fit</span>
              <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden mt-3">
                <div
                  className="h-full bg-indigo-500 rounded-full"
                  style={{ width: `${analysis.fitScore}%` }}
                />
              </div>
            </div>
          </div>

          {/* Competency Breakdown (Mastered vs Gaps) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Mastered Skills */}
            <div className="p-6 bg-slate-900 border border-slate-800 rounded-3xl space-y-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                Mastered / In-Progress Competencies
              </h3>

              {analysis.masteredSkills.length === 0 ? (
                <p className="text-xs text-slate-500">No core skills tracked yet for this role.</p>
              ) : (
                <div className="space-y-2">
                  {analysis.masteredSkills.map((sk, idx) => (
                    <div
                      key={idx}
                      className="p-3 bg-emerald-950/20 border border-emerald-500/30 rounded-xl flex items-center justify-between text-xs text-emerald-300 font-bold"
                    >
                      <span>{sk}</span>
                      <span className="text-[10px] uppercase font-semibold px-2 py-0.5 rounded bg-emerald-500/20">
                        Active Competency
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Missing Skill Gaps */}
            <div className="p-6 bg-slate-900 border border-slate-800 rounded-3xl space-y-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-amber-400" />
                Identified Skill Gaps
              </h3>

              {analysis.missingSkills.length === 0 ? (
                <div className="p-4 bg-emerald-950/20 border border-emerald-500/30 rounded-xl text-emerald-400 text-xs font-semibold">
                  Zero skill gaps detected! You meet all prerequisite competencies for this role.
                </div>
              ) : (
                <div className="space-y-2">
                  {analysis.missingSkills.map((sk, idx) => (
                    <div
                      key={idx}
                      className="p-3 bg-amber-950/20 border border-amber-500/30 rounded-xl flex items-center justify-between text-xs text-amber-300 font-bold"
                    >
                      <span>{sk}</span>
                      <span className="text-[10px] uppercase font-semibold px-2 py-0.5 rounded bg-amber-500/20">
                        Gap to Bridge
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Recommended Roadmap Courses */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-indigo-400" />
              Tailored Roadmap Courses
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {analysis.recommendedCourses.map((c) => (
                <div
                  key={c.course_id}
                  className="p-5 bg-slate-900 border border-slate-800 hover:border-indigo-500/40 rounded-2xl flex flex-col justify-between transition group"
                >
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded">
                      {c.skill?.name || "Skill"}
                    </span>
                    <h4 className="text-base font-bold text-white mt-2 group-hover:text-indigo-400 transition">
                      {c.title}
                    </h4>
                    <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                      {c.description}
                    </p>
                  </div>

                  <button
                    onClick={() => {
                      onSelectCourse(c.course_id);
                      onNavigate("courses");
                    }}
                    className="mt-4 w-full py-2 bg-slate-800 hover:bg-indigo-600 text-slate-200 hover:text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-1.5"
                  >
                    View Curriculum <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}