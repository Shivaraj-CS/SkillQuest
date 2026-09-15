import React, { useState, useEffect } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  HelpCircle,
  Terminal,
  Sparkles,
  ArrowRight,
  Play,
  BookOpen,
} from "lucide-react";
import { api } from "../services/api";

export default function Classroom({
  moduleId,
  onBack,
  onNavigate,
  onSelectQuiz,
  onSelectChallenge,
  onRewardXP,
}) {
  const [moduleData, setModuleData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [completing, setCompleting] = useState(false);

  useEffect(() => {
    async function loadModule() {
      try {
        setLoading(true);
        const res = await api.getModuleDetails(moduleId);
        if (res.success) setModuleData(res.data);
      } catch (err) {
        console.error("Failed to load module:", err);
      } finally {
        setLoading(false);
      }
    }
    if (moduleId) loadModule();
  }, [moduleId]);

  const handleMarkComplete = async () => {
    try {
      setCompleting(true);
      const res = await api.completeModule(moduleId);
      if (res.success) {
        setModuleData((prev) => ({ ...prev, is_completed: true }));
        if (res.data.gamifyResult && onRewardXP) {
          onRewardXP({
            title: "Module Conquered!",
            message: `You completed '${moduleData.title}'! Keep the momentum going.`,
            xp: res.data.gamifyResult.pointsAwarded,
            badge: res.data.gamifyResult.newBadges?.[0],
          });
        }
      }
    } catch (err) {
      console.error("Failed to complete module:", err);
    } finally {
      setCompleting(false);
    }
  };

  if (loading || !moduleData) {
    return (
      <div className="p-16 text-center text-slate-400">
        <Sparkles className="w-8 h-8 text-indigo-500 animate-spin mx-auto mb-3" />
        Loading module classroom...
      </div>
    );
  }

  const siblingModules = moduleData.course?.modules || [];
  const currentIdx = siblingModules.findIndex((m) => m.module_id === moduleId);
  const nextModule = siblingModules[currentIdx + 1];

  return (
    <div className="space-y-6 pb-16">
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-white transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Course Syllabus
        </button>

        <div className="flex items-center gap-3">
          {moduleData.is_completed ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold">
              <CheckCircle2 className="w-4 h-4" /> Completed
            </span>
          ) : (
            <button
              onClick={handleMarkComplete}
              disabled={completing}
              className="py-1.5 px-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-md shadow-indigo-600/30 transition flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4" />
              {completing ? "Recording..." : "Mark as Completed (+100 XP)"}
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Main Lesson Body (3 cols) */}
        <div className="lg:col-span-3 space-y-6">
          <div className="p-6 sm:p-8 bg-slate-900 border border-slate-800 rounded-3xl space-y-4">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <span className="font-bold text-indigo-400 uppercase tracking-wider text-[11px]">
                {moduleData.course?.title}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-slate-500" />
                {moduleData.duration}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              {moduleData.title}
            </h1>

            {/* Formatted Lesson Content */}
            <div className="mt-6 prose prose-invert max-w-none text-slate-300 text-sm leading-relaxed space-y-4">
              {moduleData.content.split("\n\n").map((para, i) => {
                if (para.startsWith("### ")) {
                  return (
                    <h3 key={i} className="text-xl font-bold text-white pt-3 border-b border-slate-800 pb-2">
                      {para.replace("### ", "")}
                    </h3>
                  );
                }
                if (para.startsWith("#### ")) {
                  return (
                    <h4 key={i} className="text-base font-bold text-indigo-300 pt-2">
                      {para.replace("#### ", "")}
                    </h4>
                  );
                }
                if (para.startsWith("```")) {
                  const codeLines = para.replace(/```[a-z]*/, "").replace(/```$/, "").trim();
                  return (
                    <div key={i} className="my-4 rounded-xl overflow-hidden border border-slate-800 bg-slate-950 p-4 font-mono text-xs text-emerald-300">
                      <pre className="overflow-x-auto whitespace-pre">{codeLines}</pre>
                    </div>
                  );
                }
                return (
                  <p key={i} className="text-slate-300">
                    {para}
                  </p>
                );
              })}
            </div>
          </div>

          {/* Interactive Assessment Triggers */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Quiz Card */}
            {moduleData.quizzes?.length > 0 && (
              <div className="p-5 bg-gradient-to-tr from-indigo-950/70 to-slate-900 border border-indigo-500/30 rounded-2xl flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-amber-500/20 text-amber-300">
                      Knowledge Check
                    </span>
                    <span className="text-xs font-bold text-amber-400">
                      +{moduleData.quizzes[0].xp_reward} XP
                    </span>
                  </div>
                  <h4 className="text-base font-bold text-white mb-1">
                    {moduleData.quizzes[0].title}
                  </h4>
                  <p className="text-xs text-slate-400">
                    Test your understanding with timer-based multiple choice questions.
                  </p>
                </div>

                <button
                  onClick={() => {
                    onSelectQuiz(moduleData.quizzes[0].quiz_id);
                    onNavigate("quiz");
                  }}
                  className="mt-4 py-2 px-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl shadow-lg shadow-amber-500/20 transition flex items-center justify-center gap-1.5"
                >
                  <HelpCircle className="w-4 h-4" /> Start Quiz Assessment
                </button>
              </div>
            )}

            {/* Practical Coding Challenge Card */}
            {moduleData.challenges?.length > 0 && (
              <div className="p-5 bg-gradient-to-tr from-purple-950/70 to-slate-900 border border-purple-500/30 rounded-2xl flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-purple-500/20 text-purple-300">
                      Practical Quest
                    </span>
                    <span className="text-xs font-bold text-purple-400">
                      +{moduleData.challenges[0].points} XP
                    </span>
                  </div>
                  <h4 className="text-base font-bold text-white mb-1">
                    {moduleData.challenges[0].title}
                  </h4>
                  <p className="text-xs text-slate-400">
                    Write real code, run sandbox test cases, and prove your engineering skill.
                  </p>
                </div>

                <button
                  onClick={() => {
                    onSelectChallenge(moduleData.challenges[0].challenge_id);
                    onNavigate("challenges");
                  }}
                  className="mt-4 py-2 px-3 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-purple-600/20 transition flex items-center justify-center gap-1.5"
                >
                  <Terminal className="w-4 h-4" /> Solve Coding Quest
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar Syllabus Checklist (1 col) */}
        <div className="space-y-4">
          <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-indigo-400" />
              Module Syllabus
            </h4>

            <div className="space-y-2">
              {siblingModules.map((sm, idx) => {
                const isCurrent = sm.module_id === moduleId;
                const isCompleted = moduleData.completed_module_ids?.includes(sm.module_id);

                return (
                  <button
                    key={sm.module_id}
                    onClick={() => {
                      setLoading(true);
                      api.getModuleDetails(sm.module_id).then((r) => {
                        if (r.success) setModuleData(r.data);
                        setLoading(false);
                      });
                    }}
                    className={`w-full p-3 rounded-xl text-left text-xs font-semibold flex items-center justify-between gap-2 transition ${
                      isCurrent
                        ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                        : "bg-slate-950/60 hover:bg-slate-800 text-slate-300"
                    }`}
                  >
                    <span className="truncate">
                      {idx + 1}. {sm.title}
                    </span>
                    {isCompleted && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}