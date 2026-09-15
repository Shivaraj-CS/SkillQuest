import React, { useState, useEffect } from "react";
import {
  BookOpen,
  Search,
  Star,
  Clock,
  User,
  GraduationCap,
  Sparkles,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import { api } from "../services/api";

export default function Courses({ onSelectCourse, onNavigate, initialSkillFilter, onSelectModule }) {
  const [courses, setCourses] = useState([]);
  const [skills, setSkills] = useState([]);
  const [enrolledMap, setEnrolledMap] = useState(new Map());
  const [loading, setLoading] = useState(true);

  // Filters
  const [selectedSkill, setSelectedSkill] = useState(initialSkillFilter || "");
  const [selectedLevel, setSelectedLevel] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    loadData();
  }, [selectedSkill, selectedLevel]);

  async function loadData() {
    try {
      setLoading(true);
      const params = {};
      if (selectedSkill) params.skillId = selectedSkill;
      if (selectedLevel) params.level = selectedLevel;

      const [coursesRes, skillsRes, enrolledRes] = await Promise.all([
        api.getCourses(params),
        api.getSkills(),
        api.getEnrolledCourses(),
      ]);

      if (coursesRes.success) setCourses(coursesRes.data);
      if (skillsRes.success) setSkills(skillsRes.data);
      if (enrolledRes.success) {
        const map = new Map();
        enrolledRes.data.forEach((e) => map.set(e.course_id, e));
        setEnrolledMap(map);
      }
    } catch (err) {
      console.error("Failed to load courses:", err);
    } finally {
      setLoading(false);
    }
  }

  const handleEnroll = async (courseId, e) => {
    e.stopPropagation();
    try {
      const res = await api.enrollCourse(courseId);
      if (res.success) {
        loadData();
      }
    } catch (err) {
      console.error("Enrollment error:", err);
    }
  };

  const filteredCourses = courses.filter((c) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      c.title.toLowerCase().includes(q) ||
      c.description.toLowerCase().includes(q) ||
      c.skill?.name.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight flex items-center gap-2.5">
          <BookOpen className="w-7 h-7 text-indigo-400" />
          Course Catalog & Learning Paths
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          Structured, gamified technical curricula. Complete modules, take quizzes, and solve coding quests.
        </p>
      </div>

      {/* Filter Controls Bar */}
      <div className="p-4 bg-slate-900/90 border border-slate-800 rounded-2xl flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search courses..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-3.5 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto">
          {/* Skill Filter Dropdown */}
          <select
            value={selectedSkill}
            onChange={(e) => setSelectedSkill(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs font-semibold text-slate-300 focus:outline-none focus:border-indigo-500"
          >
            <option value="">All Skills</option>
            {skills.map((s) => (
              <option key={s.skill_id} value={s.skill_id}>
                {s.name}
              </option>
            ))}
          </select>

          {/* Difficulty Filter */}
          <select
            value={selectedLevel}
            onChange={(e) => setSelectedLevel(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs font-semibold text-slate-300 focus:outline-none focus:border-indigo-500"
          >
            <option value="">All Levels</option>
            <option value="BEGINNER">Beginner</option>
            <option value="INTERMEDIATE">Intermediate</option>
            <option value="ADVANCED">Advanced</option>
          </select>
        </div>
      </div>

      {/* Courses Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCourses.map((course) => {
          const enrollment = enrolledMap.get(course.course_id);
          const isEnrolled = !!enrollment;

          return (
            <div
              key={course.course_id}
              onClick={() => onSelectCourse(course.course_id)}
              className="bg-slate-900/90 border border-slate-800 hover:border-indigo-500/50 rounded-2xl overflow-hidden flex flex-col justify-between transition group cursor-pointer shadow-lg hover:shadow-indigo-500/10"
            >
              <div>
                {/* Thumbnail */}
                <div className="relative h-44 w-full overflow-hidden bg-slate-950">
                  <img
                    src={
                      course.thumbnail ||
                      "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600"
                    }
                    alt={course.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                  <div className="absolute top-3 left-3 flex items-center gap-1.5">
                    <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md bg-slate-900/90 backdrop-blur-sm text-indigo-300 border border-indigo-500/30">
                      {course.skill?.name || "Tech"}
                    </span>
                  </div>
                  <div className="absolute top-3 right-3">
                    <span
                      className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md backdrop-blur-sm ${
                        course.level === "ADVANCED"
                          ? "bg-rose-900/80 text-rose-300 border border-rose-500/30"
                          : course.level === "INTERMEDIATE"
                          ? "bg-amber-900/80 text-amber-300 border border-amber-500/30"
                          : "bg-emerald-900/80 text-emerald-300 border border-emerald-500/30"
                      }`}
                    >
                      {course.level}
                    </span>
                  </div>
                </div>

                {/* Body */}
                <div className="p-5">
                  <div className="flex items-center gap-1 text-amber-400 text-xs font-bold mb-1.5">
                    <Star className="w-3.5 h-3.5 fill-amber-400" />
                    <span>{course.rating.toFixed(1)}</span>
                    <span className="text-slate-500 text-[11px] font-normal ml-1">
                      ({course._count?.enrollments || 0} students)
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-white group-hover:text-indigo-400 transition line-clamp-2 mb-2">
                    {course.title}
                  </h3>

                  <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                    {course.description}
                  </p>

                  <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-slate-500" />
                      {course.duration}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <GraduationCap className="w-3.5 h-3.5 text-slate-500" />
                      {course.modules?.length || 0} Modules
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Button */}
              <div className="p-5 pt-0">
                {isEnrolled ? (
                  <div className="space-y-2">
                    <div className="flex justify-between text-[11px] font-semibold text-slate-400">
                      <span>Progress</span>
                      <span className="text-indigo-400 font-bold">{enrollment.progressPercent}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-indigo-500 rounded-full"
                        style={{ width: `${enrollment.progressPercent}%` }}
                      />
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (enrollment.nextModule) {
                          onSelectModule(enrollment.nextModule.module_id);
                          onNavigate("classroom");
                        } else {
                          onSelectCourse(course.course_id);
                        }
                      }}
                      className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-1.5"
                    >
                      Resume Learning <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={(e) => handleEnroll(course.course_id, e)}
                    className="w-full py-2.5 bg-slate-800 hover:bg-indigo-600 text-slate-200 hover:text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-1.5 group-hover:bg-indigo-600 group-hover:text-white"
                  >
                    Enroll Now (+50 XP)
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}