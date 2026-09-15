import React, { useState, useEffect } from "react";
import {
  Terminal,
  Play,
  CheckCircle2,
  XCircle,
  Sparkles,
  ArrowLeft,
  RotateCcw,
  Code2,
  Check,
} from "lucide-react";
import { api } from "../services/api";

export default function ChallengeView({ challengeId, onBack, onRewardXP }) {
  const [challenge, setChallenge] = useState(null);
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [testResults, setTestResults] = useState(null);
  const [activeTab, setActiveTab] = useState("tests"); // 'tests' or 'instructions'

  useEffect(() => {
    async function loadChallenge() {
      try {
        setLoading(true);
        const res = await api.getChallengeDetails(challengeId);
        if (res.success) {
          setChallenge(res.data);
          setCode(res.data.starter_code);
        }
      } catch (err) {
        console.error("Failed to load challenge:", err);
      } finally {
        setLoading(false);
      }
    }
    if (challengeId) loadChallenge();
  }, [challengeId]);

  const handleRunTests = async () => {
    try {
      setRunning(true);
      const res = await api.runChallengeCode(challengeId, code);
      if (res.success) {
        setTestResults(res.data);
        setActiveTab("tests");
      }
    } catch (err) {
      console.error("Test execution failed:", err);
    } finally {
      setRunning(false);
    }
  };

  const handleSubmit = async () => {
    try {
      setRunning(true);
      const res = await api.submitChallengeCode(challengeId, code);
      if (res.success) {
        setTestResults(res.data);
        setActiveTab("tests");

        if (res.data.allPassed && onRewardXP) {
          onRewardXP({
            title: "Coding Quest Solved!",
            message: `Flawless code! All test cases passed.`,
            xp: res.data.xp_earned,
            badge: res.data.gamifyResult?.newBadges?.[0],
          });
        }
      }
    } catch (err) {
      console.error("Challenge submission failed:", err);
    } finally {
      setRunning(false);
    }
  };

  if (loading || !challenge) {
    return (
      <div className="p-16 text-center text-slate-400">
        <Sparkles className="w-8 h-8 text-purple-500 animate-spin mx-auto mb-3" />
        Loading coding quest...
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-16">
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-white transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Classroom
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setCode(challenge.starter_code)}
            className="py-1.5 px-3 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-bold transition flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset Code
          </button>
          <button
            onClick={handleRunTests}
            disabled={running}
            className="py-1.5 px-4 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold transition flex items-center gap-1.5 border border-slate-700"
          >
            <Play className="w-3.5 h-3.5 fill-current text-indigo-400" />
            {running ? "Testing..." : "Run Tests"}
          </button>
          <button
            onClick={handleSubmit}
            disabled={running}
            className="py-1.5 px-5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-purple-600/30 transition flex items-center gap-1.5"
          >
            <Check className="w-4 h-4" />
            Submit Quest (+{challenge.points} XP)
          </button>
        </div>
      </div>

      {/* Main Coding Workspace (Split View) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Problem Instructions & Test Results (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-6 bg-slate-900 border border-slate-800 rounded-3xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-purple-500/20 text-purple-300">
                  {challenge.difficulty}
                </span>
                <span className="text-xs font-bold text-purple-400">
                  +{challenge.points} XP
                </span>
              </div>
              <div className="flex gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
                <button
                  onClick={() => setActiveTab("instructions")}
                  className={`px-3 py-1 rounded-lg font-bold transition ${
                    activeTab === "instructions"
                      ? "bg-slate-800 text-white"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  Brief
                </button>
                <button
                  onClick={() => setActiveTab("tests")}
                  className={`px-3 py-1 rounded-lg font-bold transition ${
                    activeTab === "tests"
                      ? "bg-slate-800 text-white"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  Test Results
                </button>
              </div>
            </div>

            {activeTab === "instructions" ? (
              <div className="space-y-3 text-xs leading-relaxed text-slate-300">
                <h2 className="text-lg font-bold text-white">{challenge.title}</h2>
                <div className="whitespace-pre-wrap">{challenge.description}</div>
              </div>
            ) : (
              <div className="space-y-3 text-xs">
                <h3 className="font-bold text-white flex items-center justify-between">
                  <span>Sandbox Output</span>
                  {testResults && (
                    <span
                      className={`text-[11px] px-2 py-0.5 rounded font-bold ${
                        testResults.allPassed
                          ? "bg-emerald-500/20 text-emerald-400"
                          : "bg-rose-500/20 text-rose-400"
                      }`}
                    >
                      {testResults.allPassed ? "100% Passed" : "Tests Incomplete"}
                    </span>
                  )}
                </h3>

                {!testResults ? (
                  <p className="text-slate-500 py-6 text-center">
                    Click 'Run Tests' to execute your solution against test cases.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {testResults.results.map((r, i) => (
                      <div
                        key={i}
                        className={`p-3 rounded-xl border text-[11px] font-mono space-y-1 ${
                          r.passed
                            ? "bg-slate-950/80 border-emerald-500/30"
                            : "bg-slate-950/80 border-rose-500/30"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-300">Test #{r.testIndex}</span>
                          <span
                            className={`font-bold flex items-center gap-1 ${
                              r.passed ? "text-emerald-400" : "text-rose-400"
                            }`}
                          >
                            {r.passed ? (
                              <>
                                <CheckCircle2 className="w-3.5 h-3.5" /> Passed
                              </>
                            ) : (
                              <>
                                <XCircle className="w-3.5 h-3.5" /> Failed
                              </>
                            )}
                          </span>
                        </div>
                        <p className="text-slate-400">Input: {r.input}</p>
                        <p className="text-emerald-400">Expected: {r.expected}</p>
                        <p className={r.passed ? "text-slate-300" : "text-rose-400"}>
                          Actual: {r.actual}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: In-Browser Code Editor (7 cols) */}
        <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
          <div className="p-3 bg-slate-950 border-b border-slate-800 flex items-center justify-between text-xs text-slate-400 font-mono">
            <div className="flex items-center gap-2">
              <Code2 className="w-4 h-4 text-purple-400" />
              <span>solution.js</span>
            </div>
            <span className="text-[10px] text-slate-500">JavaScript Sandbox</span>
          </div>

          <div className="relative">
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              spellCheck={false}
              className="w-full h-[450px] p-4 bg-slate-950/90 text-emerald-300 font-mono text-xs leading-relaxed focus:outline-none resize-none"
            />
          </div>
        </div>
      </div>
    </div>
  );
}