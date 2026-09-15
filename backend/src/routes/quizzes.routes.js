const express = require("express");
const prisma = require("../config/db");
const { requireAuth } = require("../middleware/auth");
const { awardXP } = require("../services/gamificationService");

const router = express.Router();

// Get Quiz details and questions (without exposing correct_option)
router.get("/:id", requireAuth, async (req, res, next) => {
  try {
    const { id } = req.params;

    const quiz = await prisma.quiz.findUnique({
      where: { quiz_id: id },
      include: {
        module: {
          select: { module_id: true, title: true, course_id: true },
        },
        questions: {
          select: {
            question_id: true,
            question_text: true,
            options: true,
          },
        },
      },
    });

    if (!quiz) {
      return res.status(404).json({ success: false, message: "Quiz not found." });
    }

    res.json({ success: true, data: quiz });
  } catch (error) {
    next(error);
  }
});

// Submit Quiz answers and calculate score
router.post("/:id/submit", requireAuth, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { answers } = req.body; // Array: [{ question_id: "...", selected_option: 0 }]
    const userId = req.user.user_id;

    const quiz = await prisma.quiz.findUnique({
      where: { quiz_id: id },
      include: {
        questions: true,
        module: true,
      },
    });

    if (!quiz) {
      return res.status(404).json({ success: false, message: "Quiz not found." });
    }

    const questionMap = new Map();
    quiz.questions.forEach((q) => questionMap.set(q.question_id, q));

    let score = 0;
    const results = [];

    (answers || []).forEach((ans) => {
      const q = questionMap.get(ans.question_id);
      if (q) {
        const isCorrect = q.correct_option === ans.selected_option;
        if (isCorrect) score += 1;
        results.push({
          question_id: q.question_id,
          question_text: q.question_text,
          options: q.options,
          selected_option: ans.selected_option,
          correct_option: q.correct_option,
          is_correct: isCorrect,
          explanation: q.explanation,
        });
      }
    });

    const totalQuestions = quiz.questions.length;
    const percentage = totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;
    const passed = percentage >= 60;

    let xpEarned = 0;
    let gamifyResult = null;

    if (passed) {
      // Base quiz reward + bonus for full score
      xpEarned = quiz.xp_reward;
      if (score === totalQuestions) {
        xpEarned += 50; // Perfect score bonus!
      }

      gamifyResult = await awardXP(
        userId,
        xpEarned,
        `Quiz Passed: ${quiz.title} (${score}/${totalQuestions})`
      );
    }

    // Record attempt
    const attempt = await prisma.quizAttempt.create({
      data: {
        quiz_id: id,
        user_id: userId,
        score,
        total_questions: totalQuestions,
        xp_earned: xpEarned,
        passed,
      },
    });

    res.json({
      success: true,
      message: passed
        ? `Congratulations! You passed with ${score}/${totalQuestions} (${percentage}%). +${xpEarned} XP!`
        : `You scored ${score}/${totalQuestions} (${percentage}%). Passing requires 60%. Try again to earn XP!`,
      data: {
        attempt_id: attempt.attempt_id,
        score,
        total_questions: totalQuestions,
        percentage,
        passed,
        xp_earned: xpEarned,
        results,
        gamifyResult,
      },
    });
  } catch (error) {
    next(error);
  }
});

// Get user quiz attempt history
router.get("/user/attempts", requireAuth, async (req, res, next) => {
  try {
    const attempts = await prisma.quizAttempt.findMany({
      where: { user_id: req.user.user_id },
      include: {
        quiz: {
          select: {
            title: true,
            module: { select: { title: true } },
          },
        },
      },
      orderBy: { attempted_at: "desc" },
    });

    res.json({ success: true, data: attempts });
  } catch (error) {
    next(error);
  }
});

module.exports = router;