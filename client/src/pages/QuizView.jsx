import React, { useState, useEffect } from "react";
import {
  HelpCircle,
  Clock,
  CheckCircle2,
  XCircle,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  RotateCcw,
  Trophy,
} from "lucide-react";
import { api } from "../services/api";

export default function QuizView({ quizId, onBack, onNavigate, onRewardXP }) {
  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({}); // { [question_id]: option_index }
  const [timeLeft, setTimeLeft] = useState(300);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [results, setResults] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    async function loadQuiz() {
      try {
        setLoading(true);
        const res = await api.getQuizDetails(quizId);
        if (res.success) {
          setQuiz(res.data);
          setTimeLeft(res.data.time_limit || 300);
        }
      } catch (err) {
        console.error("Failed to load quiz:", err);
      } finally {
        setLoading(false);
      }
    }
    if (quizId) loadQuiz();
  }, [quizId]);

  // Live Timer countdown
  useEffect(() => {
    if (!quiz || isSubmitted || timeLeft <= 0) return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmitQuiz();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [quiz, isSubmitted, timeLeft]);

  const handleSelectOption = (questionId, optionIdx) => {
    if (isSubmitted) return;
    setSelectedAnswers((prev) => ({
      ...prev,
      [questionId]: optionIdx,
    }));
  };

  const handleSubmitQuiz = async () => {
    if (!quiz || isSubmitted) return;
    try {
      setSubmitting(true);
      const answersPayload = quiz.questions.map((q) => ({
        question_id: q.question_id,
        selected_option: selectedAnswers[q.question_id] ?? -1,
      }));

      const res = await api.submitQuiz(quizId, answersPayload);
      if (res.success) {
        setIsSubmitted(true);
        setResults(res.data);

        if (res.data.passed && res.data.xp_earned > 0 && onRewardXP) {
          onRewardXP({
            title: "Quiz Conquered!",
            message: `You passed with ${res.data.percentage}% accuracy!`,
            xp: res.data.xp_earned,
            badge: res.data.gamifyResult?.newBadges?.[0],
          });
        }
      }
    } catch (err) {
      console.error("Quiz submission error:", err);
    } finally {
      setSubmitting(false);
    }
  };

  const formatTime = (secs) => {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${mins.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  if (loading || !quiz) {
    return (
      <div className="p-16 text-center text-slate-400">
        <Sparkles className="w-8 h-8 text-amber-500 animate-spin mx-auto mb-3" />
        Loading Quiz questions...
      </div>
    );
  }

  const currentQ = quiz.questions[currentIndex];
  const answeredCount = Object.keys(selectedAnswers).length;
  const progressPercent = Math.round((answeredCount / quiz.questions.length) * 100);

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-16">
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-white transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Lesson
        </button>

        {!isSubmitted && (
          <div
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-black ${
              timeLeft < 60
                ? "bg-rose-500/20 text-rose-400 border-rose-500/40 animate-pulse"
                : "bg-slate-900 text-amber-400 border-slate-800"
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>Time Left: {formatTime(timeLeft)}</span>
          </div>
        )}
      </div>

      {/* Quiz Container */}
      <div className="p-6 sm:p-8 bg-slate-900 border border-slate-800 rounded-3xl space-y-6 shadow-xl">
        {/* Header info */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded">
              Knowledge Assessment
            </span>
            <h2 className="text-xl font-bold text-white mt-1">{quiz.title}</h2>
          </div>
          <span className="text-xs font-bold text-amber-400">
            +{quiz.xp_reward} XP Reward
          </span>
        </div>

        {/* Not submitted: Question Flow */}
        {!isSubmitted ? (
          <div className="space-y-6">
            {/* Progress tracker */}
            <div>
              <div className="flex justify-between text-xs text-slate-400 mb-2 font-medium">
                <span>
                  Question {currentIndex + 1} of {quiz.questions.length}
                </span>
                <span>{progressPercent}% Answered</span>
              </div>
              <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-indigo-500 rounded-full transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            {/* Question Card */}
            <div className="p-5 bg-slate-950/70 border border-slate-800 rounded-2xl">
              <h3 className="text-base font-bold text-white leading-relaxed">
                {currentQ.question_text}
              </h3>
            </div>

            {/* Options List */}
            <div className="space-y-3">
              {(currentQ.options || []).map((opt, idx) => {
                const isSelected = selectedAnswers[currentQ.question_id] === idx;
                const letter = ["A", "B", "C", "D"][idx] || idx + 1;

                return (
                  <button
                    key={idx}
                    onClick={() => handleSelectOption(currentQ.question_id, idx)}
                    className={`w-full p-4 rounded-2xl border text-left text-sm font-semibold transition flex items-center gap-3.5 group ${
                      isSelected
                        ? "bg-indigo-600/20 border-indigo-500 text-white shadow-lg shadow-indigo-500/10"
                        : "bg-slate-950/50 border-slate-800 hover:border-slate-700 text-slate-300"
                    }`}
                  >
                    <div
                      className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black shrink-0 transition ${
                        isSelected
                          ? "bg-indigo-600 text-white"
                          : "bg-slate-800 text-slate-400 group-hover:text-white"
                      }`}
                    >
                      {letter}
                    </div>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>

            {/* Navigation buttons */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-800">
              <button
                disabled={currentIndex === 0}
                onClick={() => setCurrentIndex((prev) => prev - 1)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed text-white text-xs font-bold rounded-xl transition"
              >
                Previous
              </button>

              {currentIndex < quiz.questions.length - 1 ? (
                <button
                  onClick={() => setCurrentIndex((prev) => prev + 1)}
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-md shadow-indigo-600/30 transition flex items-center gap-1.5"
                >
                  Next Question <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  onClick={handleSubmitQuiz}
                  disabled={submitting}
                  className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-emerald-600/30 transition flex items-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {submitting ? "Evaluating..." : "Submit Quiz"}
                </button>
              )}
            </div>
          </div>
        ) : (
          /* Submitted Review Results */
          <div className="space-y-6">
            <div
              className={`p-6 rounded-2xl border text-center ${
                results.passed
                  ? "bg-emerald-950/40 border-emerald-500/40 text-emerald-300"
                  : "bg-rose-950/40 border-rose-500/40 text-rose-300"
              }`}
            >
              <Trophy className="w-12 h-12 mx-auto mb-2" />
              <h3 className="text-2xl font-black text-white">
                {results.passed ? "Assessment Passed!" : "Needs Improvement"}
              </h3>
              <p className="text-sm mt-1">
                You scored {results.score} of {results.total_questions} ({results.percentage}%)
              </p>
              {results.passed && (
                <div className="mt-3 inline-block px-4 py-1.5 bg-amber-500/20 border border-amber-500/40 rounded-xl text-amber-300 font-bold text-xs">
                  +{results.xp_earned} XP Awarded to your Profile!
                </div>
              )}
            </div>

            {/* Questions breakdown review */}
            <div className="space-y-4">
              <h4 className="text-sm font-bold uppercase tracking-wider text-slate-400">
                Detailed Answers Review
              </h4>

              {results.results.map((r, i) => (
                <div
                  key={i}
                  className={`p-4 rounded-xl border text-xs space-y-2 ${
                    r.is_correct
                      ? "bg-slate-950/60 border-emerald-500/30"
                      : "bg-slate-950/60 border-rose-500/30"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-300">Question {i + 1}</span>
                    <span
                      className={`font-bold flex items-center gap-1 ${
                        r.is_correct ? "text-emerald-400" : "text-rose-400"
                      }`}
                    >
                      {r.is_correct ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" /> Correct
                        </>
                      ) : (
                        <>
                          <XCircle className="w-3.5 h-3.5" /> Incorrect
                        </>
                      )}
                    </span>
                  </div>

                  <p className="font-semibold text-white">{r.question_text}</p>

                  <div className="p-2.5 bg-slate-900 rounded-lg text-[11px] text-slate-300">
                    <p className="text-emerald-400 font-semibold">
                      Correct Answer: {r.options[r.correct_option]}
                    </p>
                    {r.explanation && (
                      <p className="text-slate-400 mt-1">{r.explanation}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-800">
              <button
                onClick={() => {
                  setIsSubmitted(false);
                  setSelectedAnswers({});
                  setCurrentIndex(0);
                  setTimeLeft(quiz.time_limit || 300);
                }}
                className="py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-xl transition flex items-center gap-2"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Retake Quiz
              </button>

              <button
                onClick={onBack}
                className="py-2.5 px-5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl transition flex items-center gap-2"
              >
                Return to Course
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}