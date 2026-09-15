const express = require("express");
const vm = require("vm");
const prisma = require("../config/db");
const { requireAuth } = require("../middleware/auth");
const { awardXP } = require("../services/gamificationService");

const router = express.Router();

// Helper to execute student code in an isolated VM sandbox
function executeSandbox(code, testCases) {
  const results = [];

  for (let i = 0; i < testCases.length; i++) {
    const test = testCases[i];
    let passed = false;
    let actualOutput = null;
    let errorMsg = null;

    try {
      const sandbox = {
        module: { exports: {} },
        console: { log: () => {} },
      };
      vm.createContext(sandbox);

      // Wrapper script
      const scriptCode = `
        ${code}
        const fn = module.exports.filterAndCountSkills || 
                   module.exports.validateUserPayload || 
                   module.exports.twoSum || 
                   Object.values(module.exports)[0];
        const res = fn ? fn${test.input} : null;
        res;
      `;

      const result = vm.runInContext(scriptCode, sandbox, { timeout: 1500 });
      actualOutput = JSON.stringify(result);

      // Compare actual vs expected
      const cleanExpected = test.expected.trim();
      if (actualOutput === cleanExpected) {
        passed = true;
      } else {
        // Handle object sorting difference
        try {
          if (JSON.stringify(JSON.parse(actualOutput)) === JSON.stringify(JSON.parse(cleanExpected))) {
            passed = true;
          }
        } catch {
          passed = false;
        }
      }
    } catch (err) {
      errorMsg = err.message || "Runtime Exception";
      actualOutput = `Error: ${errorMsg}`;
    }

    results.push({
      testIndex: i + 1,
      input: test.input,
      expected: test.expected,
      actual: actualOutput,
      passed,
      error: errorMsg,
    });
  }

  const allPassed = results.every((r) => r.passed);
  return { allPassed, results };
}

// Get challenge details
router.get("/:id", requireAuth, async (req, res, next) => {
  try {
    const { id } = req.params;

    const challenge = await prisma.challenge.findUnique({
      where: { challenge_id: id },
      include: {
        module: {
          select: { module_id: true, title: true, course_id: true },
        },
      },
    });

    if (!challenge) {
      return res.status(404).json({ success: false, message: "Challenge not found." });
    }

    res.json({ success: true, data: challenge });
  } catch (error) {
    next(error);
  }
});

// Run challenge code against test cases (dry-run without submitting)
router.post("/:id/run", requireAuth, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { code } = req.body;

    if (!code) {
      return res.status(400).json({ success: false, message: "Code content is required." });
    }

    const challenge = await prisma.challenge.findUnique({
      where: { challenge_id: id },
    });

    if (!challenge) {
      return res.status(404).json({ success: false, message: "Challenge not found." });
    }

    const testCases = Array.isArray(challenge.test_cases) ? challenge.test_cases : [];
    const evaluation = executeSandbox(code, testCases);

    res.json({
      success: true,
      data: {
        allPassed: evaluation.allPassed,
        results: evaluation.results,
      },
    });
  } catch (error) {
    next(error);
  }
});

// Submit challenge code for evaluation and XP reward
router.post("/:id/submit", requireAuth, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { code } = req.body;
    const userId = req.user.user_id;

    if (!code) {
      return res.status(400).json({ success: false, message: "Code content is required." });
    }

    const challenge = await prisma.challenge.findUnique({
      where: { challenge_id: id },
    });

    if (!challenge) {
      return res.status(404).json({ success: false, message: "Challenge not found." });
    }

    const testCases = Array.isArray(challenge.test_cases) ? challenge.test_cases : [];
    const evaluation = executeSandbox(code, testCases);

    const status = evaluation.allPassed ? "PASSED" : "FAILED";
    const score = evaluation.allPassed ? 100 : 0;
    const xpEarned = evaluation.allPassed ? challenge.points : 0;

    let gamifyResult = null;
    if (evaluation.allPassed) {
      gamifyResult = await awardXP(
        userId,
        xpEarned,
        `Challenge Solved: ${challenge.title}`
      );
    }

    const attempt = await prisma.challengeAttempt.create({
      data: {
        challenge_id: id,
        user_id: userId,
        submitted_code: code,
        status,
        score,
        xp_earned: xpEarned,
      },
    });

    res.json({
      success: true,
      message: evaluation.allPassed
        ? `Brilliant work! All test cases passed! +${xpEarned} XP awarded!`
        : "Some test cases failed. Review the test results and try again!",
      data: {
        attempt_id: attempt.attempt_id,
        status,
        score,
        xp_earned: xpEarned,
        allPassed: evaluation.allPassed,
        results: evaluation.results,
        gamifyResult,
      },
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;