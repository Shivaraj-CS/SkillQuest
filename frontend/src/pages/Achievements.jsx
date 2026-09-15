import React, { useState, useEffect } from "react";
import {
  Award,
  Sparkles,
  Flame,
  CheckCircle2,
  Lock,
  History,
  Shield,
  Trophy,
  Zap,
} from "lucide-react";
import { api } from "../services/api";

export default function Achievements() {
  const [stats, setStats] = useState(null);
  const [badges, setBadges] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadAchievements() {
      try {
        setLoading(true);
        const [statsRes, badgesRes, historyRes] = await Promise.all([
          api.getGamificationStats(),
          api.getBadges(),
          api.getPointsHistory(),
        ]);

        if (statsRes.success) setStats(statsRes.data);
        if (badgesRes.success) setBadges(badgesRes.data);
        if (historyRes.success) setHistory(historyRes.data);
      } catch (err) {
        console.error("Failed to load achievements:", err);
      } finally {
        setLoading(false);
      }
    }
    loadAchievements();
  }, []);

  if (loading || !stats) {
    return (
      <div className="p-16 text-center text-slate-400">
        <Sparkles className="w-8 h-8 text-indigo-500 animate-spin mx-auto mb-3" />
        Loading player achievements...
      </div>
    );
  }

  const { totalXP, levelInfo, streak, levelTiers } = stats;

  return (
    <div className="space-y-6 pb-16">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight flex items-center gap-2.5">
          <Award className="w-7 h-7 text-purple-400" />
          Gamification & Achievements Hub
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          Track your engineering level ladder, unlocked badges, learning streaks, and XP reward ledger.
        </p>
      </div>

      {/* Hero Level Banner */}
      <div className="p-6 sm:p-8 bg-gradient-to-r from-purple-950 via-slate-900 to-indigo-950 border border-purple-500/30 rounded-3xl grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
        <div className="md:col-span-2 space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 text-xs font-bold">
            <Shield className="w-3.5 h-3.5" />
            Ranked Tier: {levelInfo.title}
          </div>
          <h2 className="text-3xl font-black text-white">
            Level {levelInfo.level} Scholar
          </h2>
          <p className="text-slate-300 text-xs max-w-lg">
            Earn experience points (XP) by mastering modules, completing quizzes, solving coding quests, and maintaining daily streaks.
          </p>

          <div className="pt-2">
            <div className="flex justify-between text-xs font-bold text-slate-300 mb-1.5">
              <span>Current: {totalXP} XP</span>
              <span className="text-purple-400">{levelInfo.xpToNextLevel} XP to Level {levelInfo.level + 1}</span>
            </div>
            <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-purple-500 to-indigo-500 rounded-full transition-all duration-500"
                style={{ width: `${levelInfo.progressPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Streak & Stats box */}
        <div className="p-5 bg-slate-950/70 border border-slate-800 rounded-2xl flex flex-col gap-3 text-center">
          <div className="flex items-center justify-center gap-2 text-amber-400">
            <Flame className="w-6 h-6 fill-amber-400" />
            <span className="text-2xl font-black">{streak} Days</span>
          </div>
          <p className="text-xs text-slate-400">Continuous Learning Streak</p>
          <div className="pt-2 border-t border-slate-800 grid grid-cols-2 gap-2 text-xs">
            <div>
              <span className="text-white font-bold block">{stats.stats?.completedQuizzes || 0}</span>
              <span className="text-slate-500 text-[10px]">Quizzes Passed</span>
            </div>
            <div>
              <span className="text-white font-bold block">{stats.stats?.completedChallenges || 0}</span>
              <span className="text-slate-500 text-[10px]">Quests Solved</span>
            </div>
          </div>
        </div>
      </div>

      {/* Badges Showcase Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-400" />
            Badges Showcase ({badges.filter((b) => b.is_unlocked).length} of {badges.length} Unlocked)
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {badges.map((badge) => {
            const isUnlocked = badge.is_unlocked;

            return (
              <div
                key={badge.badge_id}
                className={`p-5 rounded-2xl border flex flex-col justify-between transition group ${
                  isUnlocked
                    ? "bg-slate-900/90 border-purple-500/40 shadow-lg shadow-purple-500/10 hover:border-purple-500/70"
                    : "bg-slate-950/40 border-slate-800/80 opacity-60 hover:opacity-80"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div
                      className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                        isUnlocked
                          ? "bg-gradient-to-tr from-purple-600 to-indigo-600 text-white shadow-md shadow-purple-500/30"
                          : "bg-slate-800 text-slate-600"
                      }`}
                    >
                      {isUnlocked ? (
                        <Award className="w-6 h-6" />
                      ) : (
                        <Lock className="w-5 h-5" />
                      )}
                    </div>

                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        isUnlocked
                          ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                          : "bg-slate-800 text-slate-400"
                      }`}
                    >
                      {isUnlocked ? "Unlocked" : "Locked"}
                    </span>
                  </div>

                  <h4 className="text-sm font-bold text-white mb-1">{badge.name}</h4>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    {badge.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px]">
                  <span className="text-amber-400 font-bold">
                    +{badge.points_required} Bonus XP
                  </span>
                  {isUnlocked && (
                    <span className="text-slate-500 text-[10px]">
                      Earned {new Date(badge.earned_at).toLocaleDateString()}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Points History Ledger */}
      <div className="space-y-4 pt-4">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <History className="w-5 h-5 text-indigo-400" />
          XP Transaction Ledger
        </h3>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
          <div className="divide-y divide-slate-800/80">
            {history.slice(0, 10).map((item) => (
              <div
                key={item.point_id}
                className="p-4 flex items-center justify-between text-xs hover:bg-slate-800/40 transition"
              >
                <div>
                  <p className="font-bold text-white">{item.reason}</p>
                  <p className="text-slate-500 text-[10px] mt-0.5">
                    {new Date(item.created_at).toLocaleString()}
                  </p>
                </div>
                <span className="font-extrabold text-amber-400 text-sm bg-amber-500/10 px-2.5 py-1 rounded-lg border border-amber-500/20">
                  +{item.points} XP
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}