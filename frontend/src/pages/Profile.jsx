import React, { useState, useEffect } from "react";
import {
  User,
  GraduationCap,
  Sparkles,
  Flame,
  Award,
  BookOpen,
  Edit3,
  Check,
  Save,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";

export default function Profile() {
  const { user, refreshUser } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [userSkills, setUserSkills] = useState([]);
  const [quizAttempts, setQuizAttempts] = useState([]);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    name: user?.name || "",
    college: user?.profile?.college || "",
    course: user?.profile?.course || "",
    year: user?.profile?.year || "",
    bio: user?.profile?.bio || "",
  });

  useEffect(() => {
    async function loadData() {
      try {
        const [skillsRes, attemptsRes] = await Promise.all([
          api.getMySkills(),
          api.getQuizAttempts(),
        ]);
        if (skillsRes.success) setUserSkills(skillsRes.data);
        if (attemptsRes.success) setQuizAttempts(attemptsRes.data);
      } catch (e) {
        console.error("Error loading profile data:", e);
      }
    }
    loadData();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const res = await api.updateProfile(formData);
      if (res.success) {
        setIsEditing(false);
        if (refreshUser) refreshUser();
      }
    } catch (err) {
      console.error("Update profile error:", err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-16">
      {/* Header Profile Card */}
      <div className="p-6 sm:p-8 bg-slate-900 border border-slate-800 rounded-3xl relative overflow-hidden shadow-xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <img
              src={
                user?.avatar ||
                `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(
                  user?.name || "Student"
                )}`
              }
              alt={user?.name}
              className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover border-2 border-indigo-500/40 bg-slate-950 p-1"
            />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-black text-white">{user?.name}</h1>
                <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  {user?.role}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">{user?.email}</p>
              <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-slate-300">
                <span className="flex items-center gap-1">
                  <GraduationCap className="w-4 h-4 text-indigo-400" />
                  {user?.profile?.college || "Engineering College"}
                </span>
                <span>•</span>
                <span>{user?.profile?.course || "Computer Science"}</span>
                <span>•</span>
                <span>{user?.profile?.year || "3rd Year"}</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => setIsEditing(!isEditing)}
            className="py-2 px-4 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-xl border border-slate-700 transition flex items-center gap-1.5"
          >
            <Edit3 className="w-3.5 h-3.5" />
            {isEditing ? "Cancel Edit" : "Edit Profile"}
          </button>
        </div>

        {/* Bio */}
        <p className="mt-6 pt-4 border-t border-slate-800 text-xs text-slate-300 leading-relaxed italic">
          "{user?.profile?.bio || "Passionate about skill development and practical computing."}"
        </p>
      </div>

      {/* Edit Form Modal/Drawer if editing */}
      {isEditing && (
        <form
          onSubmit={handleSave}
          className="p-6 bg-slate-900 border border-indigo-500/40 rounded-3xl space-y-4 animate-fade-in"
        >
          <h3 className="text-base font-bold text-white">Update Profile Details</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-400 mb-1">Full Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-400 mb-1">College / University</label>
              <input
                type="text"
                value={formData.college}
                onChange={(e) => setFormData({ ...formData, college: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-400 mb-1">Degree / Course</label>
              <input
                type="text"
                value={formData.course}
                onChange={(e) => setFormData({ ...formData, course: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-400 mb-1">Year of Study</label>
              <input
                type="text"
                value={formData.year}
                onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-400 mb-1">Personal Bio</label>
            <textarea
              rows={3}
              value={formData.bio}
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="py-2.5 px-5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-md shadow-indigo-600/30 transition flex items-center gap-1.5"
          >
            <Save className="w-4 h-4" />
            {saving ? "Saving Changes..." : "Save Profile"}
          </button>
        </form>
      )}

      {/* Selected Skills & Assessment History */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Selected Skills */}
        <div className="p-6 bg-slate-900 border border-slate-800 rounded-3xl space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Award className="w-4 h-4 text-indigo-400" />
            Selected Skills ({userSkills.length})
          </h3>

          {userSkills.length === 0 ? (
            <p className="text-xs text-slate-500">No skills selected yet.</p>
          ) : (
            <div className="space-y-2.5">
              {userSkills.map((us) => (
                <div
                  key={us.user_skill_id}
                  className="p-3 bg-slate-950/60 border border-slate-800 rounded-xl flex items-center justify-between"
                >
                  <span className="text-xs font-bold text-white">{us.skill.name}</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300">
                    {us.level}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Quiz Attempts */}
        <div className="p-6 bg-slate-900 border border-slate-800 rounded-3xl space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400" />
            Quiz Attempts History
          </h3>

          {quizAttempts.length === 0 ? (
            <p className="text-xs text-slate-500">No quiz attempts recorded yet.</p>
          ) : (
            <div className="space-y-2.5 max-h-64 overflow-y-auto">
              {quizAttempts.slice(0, 5).map((att) => (
                <div
                  key={att.attempt_id}
                  className="p-3 bg-slate-950/60 border border-slate-800 rounded-xl flex items-center justify-between text-xs"
                >
                  <div>
                    <h5 className="font-bold text-white truncate max-w-[180px]">
                      {att.quiz?.title || "Quiz"}
                    </h5>
                    <span className="text-[10px] text-slate-500">
                      {new Date(att.attempted_at).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="text-right">
                    <span
                      className={`font-black ${
                        att.passed ? "text-emerald-400" : "text-rose-400"
                      }`}
                    >
                      {att.score}/{att.total_questions}
                    </span>
                    <span className="text-[10px] text-amber-400 block">
                      +{att.xp_earned} XP
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}