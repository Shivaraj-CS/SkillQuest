import React, { useState, useEffect } from "react";
import {
  ArrowLeft,
  Clock,
  Star,
  User,
  GraduationCap,
  Play,
  CheckCircle2,
  HelpCircle,
  Terminal,
  Sparkles,
  Lock,
} from "lucide-react";
import { api } from "../services/api";

export default function CourseDetails({ courseId, onBack, onSelectModule, onNavigate }) {
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [enrolled, setEnrolled] = useState(false);

  useEffect(() => {
    async function loadCourse() {
      try {
        setLoading(true);
        const [courseRes, enrolledRes] = await Promise.all([
          api.getCourseDetails(courseId),
          api.getEnrolledCourses(),
        ]);

        if (courseRes.success) setCourse(courseRes.data);
        if (enrolledRes.success) {
          const isEnr = enrolledRes.data.some((e) => e.course_id === courseId);
          setEnrolled(isEnr);
        }
      } catch (err) {
        console.error("Failed to load course details:", err);
      } finally {
        setLoading(false);
      }
    }
    if (courseId) loadCourse();
  }, [courseId]);

  const handleEnroll = async () => {
    try {
      const res = await api.enrollCourse(courseId);
      if (res.success) {
        setEnrolled(true);
      }
    } catch (err) {
      console.error("Enrollment error:", err);
    }
  };

  if (loading || !course) {
    return (
      <div className="p-12 text-center text-slate-400">
        <Sparkles className="w-8 h-8 text-indigo-500 animate-spin mx-auto mb-3" />
        Loading course syllabus...
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      {/* Back Button */}
      <button
        onClick={onBack}
        className="inline-flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-white transition"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Courses
      </button>

      {/* Hero Header */}
      <div className="p-6 sm:p-8 bg-slate-900 border border-slate-800 rounded-3xl grid grid-cols-1 lg:grid-cols-3 gap-6 items-center">
        <div className="lg:col-span-2 space-y-3">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
              {course.skill?.name || "Skill Path"}
            </span>
            <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md bg-slate-800 text-slate-300">
              {course.level}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            {course.title}
          </h1>

          <p className="text-sm text-slate-300 leading-relaxed max-w-2xl">
            {course.description}
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-4 sm:gap-6 text-xs text-slate-400">
            <span className="flex items-center gap-1.5 text-amber-400 font-bold">
              <Star className="w-4 h-4 fill-amber-400" />
              {course.rating.toFixed(1)} Rating
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-slate-500" />
              {course.duration}
            </span>
            <span className="flex items-center gap-1.5">
              <User className="w-4 h-4 text-slate-500" />
              {course.instructor}
            </span>
          </div>
        </div>

        {/* Enrollment Card */}
        <div className="p-5 bg-slate-950/80 border border-slate-800 rounded-2xl flex flex-col justify-center text-center">
          <img
            src={course.thumbnail || "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600"}
            alt={course.title}
            className="w-full h-36 rounded-xl object-cover mb-4 border border-slate-800"
          />

          {enrolled ? (
            <button
              onClick={() => {
                if (course.modules.length > 0) {
                  onSelectModule(course.modules[0].module_id);
                  onNavigate("classroom");
                }
              }}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-indigo-600/30 transition flex items-center justify-center gap-2"
            >
              <Play className="w-4 h-4 fill-white" /> Continue Learning
            </button>
          ) : (
            <button
              onClick={handleEnroll}
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-600/30 transition"
            >
              Enroll in Course (+50 XP)
            </button>
          )}
        </div>
      </div>

      {/* Modules Syllabus */}
      <div className="space-y-4">
        <h2 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
          <GraduationCap className="w-5 h-5 text-indigo-400" />
          Course Curriculum & Modules ({course.modules.length})
        </h2>

        <div className="space-y-3">
          {course.modules.map((mod, index) => (
            <div
              key={mod.module_id}
              className="p-5 bg-slate-900/90 border border-slate-800 hover:border-slate-700 rounded-2xl transition group flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-xs font-black text-indigo-400 shrink-0 mt-0.5">
                  0{index + 1}
                </div>
                <div>
                  <h4 className="text-base font-bold text-white group-hover:text-indigo-400 transition">
                    {mod.title}
                  </h4>
                  <div className="flex items-center gap-3 mt-1 text-xs text-slate-400">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-500" /> {mod.duration}
                    </span>
                    {mod.quizzes?.length > 0 && (
                      <span className="flex items-center gap-1 text-amber-400 font-semibold">
                        <HelpCircle className="w-3 h-3" /> Quiz (+{mod.quizzes[0].xp_reward} XP)
                      </span>
                    )}
                    {mod.challenges?.length > 0 && (
                      <span className="flex items-center gap-1 text-purple-400 font-semibold">
                        <Terminal className="w-3 h-3" /> Coding Quest (+{mod.challenges[0].points} XP)
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <button
                onClick={() => {
                  onSelectModule(mod.module_id);
                  onNavigate("classroom");
                }}
                className="py-2 px-4 bg-indigo-600/10 hover:bg-indigo-600 text-indigo-400 hover:text-white border border-indigo-500/20 rounded-xl text-xs font-bold transition flex items-center gap-1.5 self-end sm:self-center"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                Start Module
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}