import React, { useState, useEffect } from "react";
import {
  Medal,
  Trophy,
  Flame,
  Award,
  Sparkles,
  Crown,
  TrendingUp,
} from "lucide-react";
import { api } from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function Leaderboard() {
  const { user } = useAuth();
  const [period, setPeriod] = useState("all-time"); // 'weekly', 'monthly', 'all-time'
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadLeaderboard() {
      try {
        setLoading(true);
        const res = await api.getLeaderboard(period);
        if (res.success) setData(res.data);
      } catch (err) {
        console.error("Failed to load leaderboard:", err);
      } finally {
        setLoading(false);
      }
    }
    loadLeaderboard();
  }, [period]);

  if (loading || !data) {
    return (
      <div className="p-16 text-center text-slate-400">
        <Sparkles className="w-8 h-8 text-amber-500 animate-spin mx-auto mb-3" />
        Loading leaderboard rankings...
      </div>
    );
  }

  const { topThree, rankings } = data;

  return (
    <div className="space-y-6 pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight flex items-center gap-2.5">
            <Medal className="w-7 h-7 text-amber-400" />
            Global Student Leaderboard
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Compete with students across colleges. Level up, earn badges, and dominate the ranks!
          </p>
        </div>

        {/* Period Selector Tabs */}
        <div className="flex items-center gap-1 bg-slate-900 border border-slate-800 p-1 rounded-xl">
          {[
            { id: "weekly", label: "Weekly" },
            { id: "monthly", label: "Monthly" },
            { id: "all-time", label: "All-Time" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setPeriod(tab.id)}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition ${
                period === tab.id
                  ? "bg-indigo-600 text-white shadow"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Top 3 Podium */}
      {topThree.length >= 3 && (
        <div className="grid grid-cols-3 gap-3 sm:gap-6 pt-8 pb-4 items-end max-w-2xl mx-auto text-center">
          {/* Rank 2 (Silver) */}
          <div className="flex flex-col items-center">
            <div className="relative mb-2">
              <img
                src={topThree[1].avatar}
                alt={topThree[1].name}
                className="w-14 h-14 sm:w-20 sm:h-20 rounded-full border-4 border-slate-400 object-cover shadow-xl"
              />
              <span className="absolute -bottom-2 -right-1 w-6 h-6 rounded-full bg-slate-400 text-slate-950 font-black text-xs flex items-center justify-center">
                2
              </span>
            </div>
            <h4 className="text-xs sm:text-sm font-bold text-white truncate max-w-[100px] sm:max-w-none">
              {topThree[1].name}
            </h4>
            <span className="text-[11px] font-extrabold text-amber-400">
              {topThree[1].xp} XP
            </span>
            <div className="w-full h-24 sm:h-32 mt-3 bg-gradient-to-t from-slate-900 to-slate-800/80 border-t-2 border-slate-400 rounded-t-2xl flex items-center justify-center font-black text-2xl text-slate-400">
              🥈 2nd
            </div>
          </div>

          {/* Rank 1 (Gold) */}
          <div className="flex flex-col items-center">
            <Crown className="w-8 h-8 text-amber-400 animate-bounce mb-1" />
            <div className="relative mb-2">
              <img
                src={topThree[0].avatar}
                alt={topThree[0].name}
                className="w-18 h-18 sm:w-24 sm:h-24 rounded-full border-4 border-amber-400 object-cover shadow-2xl shadow-amber-500/20"
              />
              <span className="absolute -bottom-2 -right-1 w-7 h-7 rounded-full bg-amber-400 text-slate-950 font-black text-xs flex items-center justify-center">
                1
              </span>
            </div>
            <h4 className="text-xs sm:text-base font-bold text-white truncate max-w-[120px] sm:max-w-none">
              {topThree[0].name}
            </h4>
            <span className="text-xs sm:text-sm font-black text-amber-400">
              {topThree[0].xp} XP
            </span>
            <div className="w-full h-32 sm:h-44 mt-3 bg-gradient-to-t from-slate-900 to-amber-950/40 border-t-4 border-amber-400 rounded-t-2xl flex items-center justify-center font-black text-3xl text-amber-400 shadow-xl shadow-amber-500/10">
              👑 1st
            </div>
          </div>

          {/* Rank 3 (Bronze) */}
          <div className="flex flex-col items-center">
            <div className="relative mb-2">
              <img
                src={topThree[2].avatar}
                alt={topThree[2].name}
                className="w-14 h-14 sm:w-20 sm:h-20 rounded-full border-4 border-amber-700 object-cover shadow-xl"
              />
              <span className="absolute -bottom-2 -right-1 w-6 h-6 rounded-full bg-amber-700 text-white font-black text-xs flex items-center justify-center">
                3
              </span>
            </div>
            <h4 className="text-xs sm:text-sm font-bold text-white truncate max-w-[100px] sm:max-w-none">
              {topThree[2].name}
            </h4>
            <span className="text-[11px] font-extrabold text-amber-400">
              {topThree[2].xp} XP
            </span>
            <div className="w-full h-20 sm:h-24 mt-3 bg-gradient-to-t from-slate-900 to-slate-800/80 border-t-2 border-amber-700 rounded-t-2xl flex items-center justify-center font-black text-2xl text-amber-700">
              🥉 3rd
            </div>
          </div>
        </div>
      )}

      {/* Rankings Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-xl">
        <div className="p-4 bg-slate-950 border-b border-slate-800 grid grid-cols-12 text-[11px] font-bold uppercase tracking-wider text-slate-400">
          <div className="col-span-1 text-center">Rank</div>
          <div className="col-span-6 sm:col-span-5">Student</div>
          <div className="col-span-2 text-center">Level</div>
          <div className="hidden sm:block sm:col-span-2 text-center">Streak</div>
          <div className="col-span-3 sm:col-span-2 text-right pr-4">XP Points</div>
        </div>

        <div className="divide-y divide-slate-800/60">
          {rankings.map((student) => {
            const isMe = student.is_current_user;

            return (
              <div
                key={student.user_id}
                className={`p-4 grid grid-cols-12 items-center text-xs transition ${
                  isMe
                    ? "bg-indigo-950/40 border-l-4 border-indigo-500 font-bold"
                    : "hover:bg-slate-800/30"
                }`}
              >
                <div className="col-span-1 text-center font-black text-sm text-slate-300">
                  {student.rank === 1
                    ? "🥇"
                    : student.rank === 2
                    ? "🥈"
                    : student.rank === 3
                    ? "🥉"
                    : `#${student.rank}`}
                </div>

                <div className="col-span-6 sm:col-span-5 flex items-center gap-3">
                  <img
                    src={student.avatar}
                    alt={student.name}
                    className="w-8 h-8 rounded-lg object-cover border border-slate-700 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="font-bold text-white truncate flex items-center gap-1.5">
                      {student.name}
                      {isMe && (
                        <span className="text-[10px] px-1.5 py-0.2 bg-indigo-500/20 text-indigo-300 rounded">
                          You
                        </span>
                      )}
                    </p>
                    <span className="text-[10px] text-slate-400">
                      {student.badges_count} Badges Earned
                    </span>
                  </div>
                </div>

                <div className="col-span-2 text-center">
                  <span className="px-2 py-0.5 rounded bg-purple-500/10 text-purple-300 text-[11px] font-bold border border-purple-500/20">
                    Lvl {student.level}
                  </span>
                </div>

                <div className="hidden sm:flex sm:col-span-2 items-center justify-center gap-1 text-amber-400 font-bold">
                  <Flame className="w-3.5 h-3.5 fill-amber-400" />
                  <span>{student.streak}d</span>
                </div>

                <div className="col-span-3 sm:col-span-2 text-right pr-4 font-black text-sm text-amber-400">
                  {student.xp} XP
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}