import React, { useState, useEffect } from "react";
import {
  Target,
  CheckCircle2,
  Plus,
  BookOpen,
  Users,
  Sparkles,
  ArrowRight,
  Code,
  Database,
  Cloud,
  Palette,
  Cpu,
  Lock,
  MessageSquare,
} from "lucide-react";
import { api } from "../services/api";

const ICON_MAP = {
  Globe: Code,
  Binary: Code,
  Database: Database,
  Cloud: Cloud,
  Palette: Palette,
  Cpu: Cpu,
  Lock: Lock,
  Users: MessageSquare,
};

export default function Skills({ onNavigate, onFilterCoursesBySkill }) {
  const [skills, setSkills] = useState([]);
  const [mySkills, setMySkills] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("ALL");

  useEffect(() => {
    loadSkillsData();
  }, []);

  async function loadSkillsData() {
    try {
      setLoading(true);
      const [allRes, myRes] = await Promise.all([
        api.getSkills(),
        api.getMySkills(),
      ]);

      if (allRes.success) setSkills(allRes.data);
      if (myRes.success) {
        const set = new Set(myRes.data.map((us) => us.skill_id));
        setMySkills(set);
      }
    } catch (err) {
      console.error("Failed to load skills:", err);
    } finally {
      setLoading(false);
    }
  }

  const handleToggle = async (skillId) => {
    try {
      const res = await api.toggleSkill(skillId, "BEGINNER");
      if (res.success) {
        setMySkills((prev) => {
          const next = new Set(prev);
          if (next.has(skillId)) next.delete(skillId);
          else next.add(skillId);
          return next;
        });
      }
    } catch (err) {
      console.error("Toggle skill error:", err);
    }
  };

  const categories = ["ALL", ...new Set(skills.map((s) => s.category))];

  const filteredSkills = skills.filter((s) =>
    selectedCategory === "ALL" ? true : s.category === selectedCategory
  );

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight flex items-center gap-2.5">
            <Target className="w-7 h-7 text-indigo-400" />
            Skill Selection & Career Paths
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Choose the technical and professional skills you want to build. Track your level and unlock verified courses.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 p-1 rounded-xl overflow-x-auto">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap ${
                selectedCategory === cat
                  ? "bg-indigo-600 text-white shadow"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Skills Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredSkills.map((skill) => {
          const isTracked = mySkills.has(skill.skill_id);
          const IconComponent = ICON_MAP[skill.icon] || Code;

          return (
            <div
              key={skill.skill_id}
              className={`p-6 bg-slate-900/90 border rounded-2xl flex flex-col justify-between transition group relative overflow-hidden ${
                isTracked
                  ? "border-indigo-500/60 shadow-lg shadow-indigo-500/10"
                  : "border-slate-800 hover:border-slate-700"
              }`}
            >
              {isTracked && (
                <div className="absolute top-3 right-3 flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  <CheckCircle2 className="w-3 h-3" /> Tracked
                </div>
              )}

              <div>
                <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-indigo-600/20 to-purple-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 mb-4 group-hover:scale-110 transition">
                  <IconComponent className="w-6 h-6" />
                </div>

                <span className="text-[10px] font-bold uppercase tracking-wider text-purple-400 block mb-1">
                  {skill.category}
                </span>
                <h3 className="text-lg font-bold text-white mb-2">{skill.name}</h3>
                <p className="text-xs text-slate-400 leading-relaxed line-clamp-3">
                  {skill.description}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-800/80 flex flex-col gap-3">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span className="flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5 text-slate-500" />
                    {skill._count?.courses || 0} Courses
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-slate-500" />
                    {skill._count?.user_skills || 0} Students
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    onClick={() => handleToggle(skill.skill_id)}
                    className={`py-2 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                      isTracked
                        ? "bg-slate-800 text-slate-300 hover:bg-slate-700"
                        : "bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/20"
                    }`}
                  >
                    {isTracked ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        Tracking
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5" />
                        Track Skill
                      </>
                    )}
                  </button>

                  <button
                    onClick={() => {
                      if (onFilterCoursesBySkill) onFilterCoursesBySkill(skill.skill_id);
                      onNavigate("courses");
                    }}
                    className="py-2 px-3 bg-slate-800/80 hover:bg-slate-800 text-slate-300 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1"
                  >
                    View Courses <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}