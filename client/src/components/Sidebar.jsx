import React from "react";
import {
  LayoutDashboard,
  Target,
  BookOpen,
  HelpCircle,
  Terminal,
  Award,
  Medal,
  BarChart3,
  User,
  ShieldAlert,
  Sparkles,
  ChevronRight,
  GraduationCap,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Sidebar({ currentTab, onNavigate }) {
  const { user, isAdmin } = useAuth();

  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "skills", label: "Skill Selection", icon: Target },
    { id: "courses", label: "Courses & LMS", icon: BookOpen },
    { id: "quiz", label: "Quizzes", icon: HelpCircle },
    { id: "challenges", label: "Coding Quests", icon: Terminal },
    { id: "achievements", label: "Badges & Levels", icon: Award },
    { id: "leaderboard", label: "Leaderboard", icon: Medal },
    { id: "analytics", label: "Progress Analytics", icon: BarChart3 },
    { id: "ai", label: "AI Skill Gap", icon: Sparkles, badge: "AI" },
    { id: "profile", label: "Student Profile", icon: User },
  ];

  if (isAdmin) {
    navItems.push({
      id: "admin",
      label: "Admin Console",
      icon: ShieldAlert,
      adminOnly: true,
    });
  }

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between shrink-0 h-[calc(100vh-61px)] sticky top-[61px]">
      {/* Navigation List */}
      <div className="p-4 space-y-1.5 overflow-y-auto">
        <div className="px-3 pb-2 pt-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">
          Main Menu
        </div>

        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;

          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition group ${
                isActive
                  ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/25"
                  : item.adminOnly
                  ? "text-rose-400 hover:bg-rose-500/10"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/70"
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon
                  className={`w-4 h-4 transition ${
                    isActive
                      ? "text-white"
                      : item.adminOnly
                      ? "text-rose-400"
                      : "text-slate-400 group-hover:text-indigo-400"
                  }`}
                />
                <span>{item.label}</span>
              </div>

              {item.badge && (
                <span className="text-[10px] font-bold px-1.5 py-0.5 bg-gradient-to-r from-purple-500 to-indigo-500 text-white rounded">
                  {item.badge}
                </span>
              )}
              {item.adminOnly && (
                <span className="text-[10px] font-bold px-1.5 py-0.5 bg-rose-500/20 text-rose-300 rounded">
                  Admin
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Mini Player Level Card at bottom */}
      <div className="p-4 border-t border-slate-800">
        <div className="p-3 bg-slate-950/70 rounded-xl border border-slate-800">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="font-bold text-slate-300 flex items-center gap-1.5">
              <GraduationCap className="w-3.5 h-3.5 text-indigo-400" />
              Level {user?.levelInfo?.level || 1}
            </span>
            <span className="font-bold text-indigo-400">
              {user?.levelInfo?.progressPercent || 0}%
            </span>
          </div>

          <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden mb-2">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all duration-500"
              style={{ width: `${user?.levelInfo?.progressPercent || 0}%` }}
            />
          </div>

          <p className="text-[11px] text-slate-400 text-center font-medium">
            {user?.levelInfo?.xpToNextLevel || 0} XP to Level {(user?.levelInfo?.level || 1) + 1}
          </p>
        </div>
      </div>
    </aside>
  );
}