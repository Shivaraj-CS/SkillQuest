import React, { useEffect } from "react";
import confetti from "canvas-confetti";
import { Award, Sparkles, X } from "lucide-react";

export default function XPModal({ isOpen, onClose, data }) {
  useEffect(() => {
    if (isOpen) {
      // Fire confetti burst
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
          colors: ["#6366f1", "#a855f7", "#eab308", "#10b981", "#ec4899"],
        });
      } catch (e) {
        console.log("Confetti trigger:", e);
      }
    }
  }, [isOpen]);

  if (!isOpen || !data) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-md p-6 bg-slate-900 border-2 border-indigo-500/40 rounded-2xl shadow-2xl shadow-indigo-500/20 text-center">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1 text-slate-400 hover:text-white rounded-lg transition"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="w-20 h-20 mx-auto mb-4 bg-gradient-to-tr from-amber-500 to-yellow-300 rounded-full flex items-center justify-center shadow-lg shadow-amber-500/30 animate-bounce">
          <Sparkles className="w-10 h-10 text-slate-950" />
        </div>

        <h3 className="text-2xl font-black text-white tracking-tight">
          {data.title || "Quest Completed!"}
        </h3>
        <p className="mt-2 text-sm text-slate-300">
          {data.message || "Brilliant effort! Your skill points have been awarded."}
        </p>

        {data.xp && (
          <div className="my-5 py-3 px-4 bg-slate-950/70 border border-amber-500/30 rounded-xl inline-flex items-center gap-3">
            <span className="text-3xl font-black text-amber-400">+{data.xp} XP</span>
            <span className="text-xs font-semibold px-2 py-1 bg-amber-500/20 text-amber-300 rounded">
              Earned
            </span>
          </div>
        )}

        {data.badge && (
          <div className="p-4 mb-4 bg-gradient-to-r from-indigo-950/80 to-purple-950/80 border border-purple-500/40 rounded-xl flex items-center gap-3 text-left">
            <div className="p-2 bg-purple-500/20 text-purple-300 rounded-lg">
              <Award className="w-7 h-7" />
            </div>
            <div>
              <span className="text-xs uppercase tracking-wider font-bold text-purple-400">
                New Badge Unlocked!
              </span>
              <h4 className="font-bold text-white text-base">{data.badge.name}</h4>
              <p className="text-xs text-slate-400">{data.badge.description}</p>
            </div>
          </div>
        )}

        <button
          onClick={onClose}
          className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-lg shadow-indigo-600/30 transition transform hover:-translate-y-0.5"
        >
          Claim & Continue Quest
        </button>
      </div>
    </div>
  );
}