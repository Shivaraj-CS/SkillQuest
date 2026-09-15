import React, { useState } from "react";
import {
  Flame,
  Sparkles,
  Shield,
  User as UserIcon,
  LogOut,
  Settings,
  Search,
  BookOpen,
  Trophy,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Navbar({ onNavigate, currentTab }) {
  const { user, logout, isAdmin } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const streak = user?.streak_count || 1;
  const totalXp = user?.total_xp || 0;
  const level = user?.levelInfo?.level || 1;
  const levelTitle = user?.levelInfo?.title || "Novice Explorer";
  const progressPercent = user?.levelInfo?.progressPercent || 0;

  return (
    <header className="sticky top-0 z-40 w-full bg-slate-900/90 backdrop-blur-md border-b border-slate-800 px-4 sm:px-6 py-3 flex items-center justify-between">
      {/* Left: Brand / Title */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => onNavigate("dashboard")}
          className="flex items-center gap-2.5 text-left group"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-purple-500 flex items-center justify-center shadow-md shadow-indigo-500/20 group-hover:scale-105 transition">
            <Trophy className="w-5 h-5 text-white" />
          </div>
          <div>
            <span className="text-xl font-black tracking-tight text-white flex items-center gap-1.5">
              Skill<span className="text-indigo-400">Quest</span>
            </span>
            <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400 block -mt-1">
              Gamified Learning
            </span>
          </div>
        </button>
      </div>

      {/* Center: Search / Filter input */}
      <div className="hidden md:flex items-center flex-1 max-w-md mx-8">
        <div className="relative w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search courses, skills, quizzes..."
            className="w-full bg-slate-950/70 border border-slate-800 rounded-xl pl-10 pr-4 py-1.5 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition"
          />
        </div>
      </div>

      {/* Right: Gamified Stats Pills & Profile */}
      <div className="flex items-center gap-3">
        {/* Streak Counter Pill */}
        <div
          title={`${streak}-day active learning streak! Log in daily to maintain.`}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-500/10 border border-amber-500/30 rounded-xl text-amber-400 font-bold text-sm cursor-pointer hover:bg-amber-500/20 transition"
        >
          <Flame className="w-4 h-4 fill-amber-400 text-amber-500 animate-pulse" />
          <span>{streak}d</span>
        </div>

        {/* XP Pill with Mini Progress */}
        <div
          onClick={() => onNavigate("achievements")}
          title="Click to view XP Breakdown & Badges"
          className="flex items-center gap-2 px-3 py-1.5 bg-indigo-500/10 border border-indigo-500/30 rounded-xl text-indigo-300 font-bold text-sm cursor-pointer hover:bg-indigo-500/20 transition"
        >
          <Sparkles className="w-4 h-4 text-indigo-400" />
          <span>{totalXp} XP</span>
          <div className="hidden lg:block w-12 h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-indigo-500 rounded-full"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Level Badge Pill */}
        <div
          onClick={() => onNavigate("achievements")}
          className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-purple-500/10 border border-purple-500/30 rounded-xl text-purple-300 font-bold text-xs cursor-pointer hover:bg-purple-500/20 transition"
        >
          <Shield className="w-3.5 h-3.5 text-purple-400" />
          <span>Lvl {level}</span>
        </div>

        {/* Role Pill */}
        <span
          className={`text-[11px] font-extrabold uppercase px-2 py-0.5 rounded-md ${
            isAdmin
              ? "bg-rose-500/20 text-rose-400 border border-rose-500/30"
              : "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
          }`}
        >
          {isAdmin ? "Admin" : "Student"}
        </span>

        {/* User Profile Dropdown */}
        <div className="relative">
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center gap-2 p-1 rounded-xl hover:bg-slate-800 transition"
          >
            <img
              src={
                user?.avatar ||
                `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(
                  user?.name || "Student"
                )}`
              }
              alt="Avatar"
              className="w-8 h-8 rounded-lg object-cover border border-slate-700 bg-slate-800"
            />
          </button>

          {dropdownOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl py-2 z-50 animate-fade-in">
              <div className="px-4 py-2 border-b border-slate-800">
                <p className="text-sm font-bold text-white truncate">{user?.name}</p>
                <p className="text-xs text-slate-400 truncate">{user?.email}</p>
                <p className="text-xs font-semibold text-indigo-400 mt-1">{levelTitle}</p>
              </div>

              <button
                onClick={() => {
                  onNavigate("profile");
                  setDropdownOpen(false);
                }}
                className="w-full px-4 py-2 text-left text-sm text-slate-300 hover:bg-slate-800 flex items-center gap-2"
              >
                <UserIcon className="w-4 h-4 text-slate-400" />
                Student Profile
              </button>

              <button
                onClick={() => {
                  onNavigate("analytics");
                  setDropdownOpen(false);
                }}
                className="w-full px-4 py-2 text-left text-sm text-slate-300 hover:bg-slate-800 flex items-center gap-2"
              >
                <BookOpen className="w-4 h-4 text-slate-400" />
                Progress Analytics
              </button>

              {isAdmin && (
                <button
                  onClick={() => {
                    onNavigate("admin");
                    setDropdownOpen(false);
                  }}
                  className="w-full px-4 py-2 text-left text-sm text-rose-300 hover:bg-slate-800 flex items-center gap-2"
                >
                  <Settings className="w-4 h-4 text-rose-400" />
                  Admin Console
                </button>
              )}

              <div className="border-t border-slate-800 my-1" />

              <button
                onClick={() => {
                  logout();
                  setDropdownOpen(false);
                }}
                className="w-full px-4 py-2 text-left text-sm text-rose-400 hover:bg-slate-800 flex items-center gap-2 font-medium"
              >
                <LogOut className="w-4 h-4 text-rose-400" />
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}