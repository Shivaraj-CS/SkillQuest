const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting SkillQuest database seeding...");

  // Clean existing data in reverse dependency order
  await prisma.userBadge.deleteMany();
  await prisma.badge.deleteMany();
  await prisma.userPoint.deleteMany();
  await prisma.leaderboard.deleteMany();
  await prisma.challengeAttempt.deleteMany();
  await prisma.challenge.deleteMany();
  await prisma.quizAttempt.deleteMany();
  await prisma.question.deleteMany();
  await prisma.quiz.deleteMany();
  await prisma.progress.deleteMany();
  await prisma.module.deleteMany();
  await prisma.enrollment.deleteMany();
  await prisma.course.deleteMany();
  await prisma.userSkill.deleteMany();
  await prisma.skill.deleteMany();
  await prisma.studentProfile.deleteMany();
  await prisma.user.deleteMany();

  console.log("🧹 Cleaned existing records.");

  // 1. Create Badges
  const badgesData = [
    {
      name: "First Quest",
      description: "Completed your first learning module on SkillQuest.",
      icon: "Sparkles",
      points_required: 50,
      condition_type: "MODULE_COMPLETE",
      condition_value: 1,
    },
    {
      name: "Quiz Whiz",
      description: "Scored 100% on any module quiz.",
      icon: "Award",
      points_required: 100,
      condition_type: "QUIZ_PERFECT",
      condition_value: 1,
    },
    {
      name: "Code Warrior",
      description: "Solved your first practical coding challenge.",
      icon: "Code",
      points_required: 150,
      condition_type: "CHALLENGE_COMPLETE",
      condition_value: 1,
    },
    {
      name: "Streak Igniter",
      description: "Maintained an active 3-day learning streak.",
      icon: "Flame",
      points_required: 100,
      condition_type: "STREAK",
      condition_value: 3,
    },
    {
      name: "Streak Master",
      description: "Maintained an unbroken 7-day learning streak.",
      icon: "Zap",
      points_required: 250,
      condition_type: "STREAK",
      condition_value: 7,
    },
    {
      name: "XP Titan",
      description: "Reached over 1,000 total Experience Points.",
      icon: "Shield",
      points_required: 200,
      condition_type: "XP",
      condition_value: 1000,
    },
    {
      name: "Course Conqueror",
      description: "Completed all modules in a certified course.",
      icon: "Trophy",
      points_required: 300,
      condition_type: "COURSE_COMPLETE",
      condition_value: 1,
    },
    {
      name: "Bug Hunter",
      description: "Successfully solved 5 practical coding challenges.",
      icon: "Terminal",
      points_required: 250,
      condition_type: "CHALLENGE_COUNT",
      condition_value: 5,
    },
    {
      name: "Trivia Champion",
      description: "Successfully completed 5 module quizzes.",
      icon: "CheckCircle",
      points_required: 200,
      condition_type: "QUIZ_COUNT",
      condition_value: 5,
    },
    {
      name: "Grandmaster Scholar",
      description: "Surpassed 2,500 XP and attained Master tier.",
      icon: "Crown",
      points_required: 500,
      condition_type: "XP",
      condition_value: 2500,
    },
  ];

  const badges = {};
  for (const b of badgesData) {
    const created = await prisma.badge.create({ data: b });
    badges[b.name] = created;
  }
  console.log(`✅ Created ${badgesData.length} Badges.`);

  // 2. Create Skills
  const skillsData = [
    {
      name: "Web Development",
      description: "Full-stack web architecture, React, Node.js, modern HTTP APIs, and responsive frontends.",
      icon: "Globe",
      category: "Software Engineering",
    },
    {
      name: "Data Structures & Algorithms",
      description: "Core algorithmic problem solving, Big-O analysis, trees, dynamic programming, and graphs.",
      icon: "Binary",
      category: "Computer Science",
    },
    {
      name: "Database Systems",
      description: "Relational schema design, SQL querying, indexing, PostgreSQL performance tuning, and ORMs.",
      icon: "Database",
      category: "Backend & Systems",
    },
    {
      name: "Cloud Computing & DevOps",
      description: "Containerization with Docker, CI/CD automation, cloud deployment, and infrastructure.",
      icon: "Cloud",
      category: "Infrastructure",
    },
    {
      name: "UI/UX Design",
      description: "Human-centered design systems, wireframing, color psychology, accessibility, and modern interfaces.",
      icon: "Palette",
      category: "Design",
    },
    {
      name: "Data Science & AI",
      description: "Python data analysis, statistical modeling, machine learning fundamentals, and LLMs.",
      icon: "Cpu",
      category: "Artificial Intelligence",
    },
    {
      name: "Cybersecurity",
      description: "Application security fundamentals, OWASP Top 10, JWT security, and vulnerability mitigation.",
      icon: "Lock",
      category: "Security",
    },
    {
      name: "Professional & Soft Skills",
      description: "Technical communication, resume building, agile sprint collaboration, and interview mastery.",
      icon: "Users",
      category: "Career",
    },
  ];

  const skills = {};
  for (const s of skillsData) {
    const created = await prisma.skill.create({ data: s });
    skills[s.name] = created;
  }
  console.log(`✅ Created ${skillsData.length} Skills.`);

  // 3. Create Users (Admin & Students)
  const passwordHashAdmin = await bcrypt.hash("admin123", 10);
  const passwordHashStudent = await bcrypt.hash("student123", 10);

  const admin = await prisma.user.create({
    data: {
      name: "Professor Eleanor Vance",
      email: "admin@skillquest.com",
      password_hash: passwordHashAdmin,
      role: "ADMIN",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
      streak_count: 24,
    },
  });

  const demoStudent = await prisma.user.create({
    data: {
      name: "Alex Morgan",
      email: "student@skillquest.com",
      password_hash: passwordHashStudent,
      role: "STUDENT",
      avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80",
      streak_count: 5,
      profile: {
        create: {
          college: "National Institute of Technology",
          course: "Computer Science & Engineering",
          year: "3rd Year",
          bio: "Passionate about full-stack web applications, clean architecture, and gamified learning. Aiming for an SDE internship!",
        },
      },
      points: {
        create: [
          { points: 100, reason: "Welcome Bonus: Account Setup" },
          { points: 100, reason: "Completed Module: React 19 Fundamentals" },
          { points: 100, reason: "Scored 100% on React State Quiz" },
          { points: 150, reason: "Solved Practical Challenge: Dynamic Counter & Filter" },
          { points: 50, reason: "3-Day Learning Streak Maintained" },
          { points: 100, reason: "Completed Module: Express RESTful APIs" },
          { points: 150, reason: "Solved Practical Challenge: Express Request Validator" },
        ],
      },
    },
  });

  // Assign user skills to Alex
  await prisma.userSkill.createMany({
    data: [
      { user_id: demoStudent.user_id, skill_id: skills["Web Development"].skill_id, level: "INTERMEDIATE" },
      { user_id: demoStudent.user_id, skill_id: skills["Data Structures & Algorithms"].skill_id, level: "BEGINNER" },
      { user_id: demoStudent.user_id, skill_id: skills["Database Systems"].skill_id, level: "BEGINNER" },
    ],
  });

  // Assign initial badges to Alex
  await prisma.userBadge.createMany({
    data: [
      { user_id: demoStudent.user_id, badge_id: badges["First Quest"].badge_id },
      { user_id: demoStudent.user_id, badge_id: badges["Quiz Whiz"].badge_id },
      { user_id: demoStudent.user_id, badge_id: badges["Code Warrior"].badge_id },
      { user_id: demoStudent.user_id, badge_id: badges["Streak Igniter"].badge_id },
    ],
  });

  // Create additional students for realistic leaderboard
  const studentProfiles = [
    {
      name: "Priya Sharma",
      email: "priya.sharma@skillquest.com",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
      streak_count: 14,
      total_xp: 2850,
      level: 6,
      weekly_xp: 680,
      monthly_xp: 2100,
    },
    {
      name: "Marcus Chen",
      email: "marcus.chen@skillquest.com",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
      streak_count: 11,
      total_xp: 2150,
      level: 5,
      weekly_xp: 520,
      monthly_xp: 1750,
    },
    {
      name: "Ananya Patel",
      email: "ananya.patel@skillquest.com",
      avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80",
      streak_count: 7,
      total_xp: 1620,
      level: 4,
      weekly_xp: 380,
      monthly_xp: 1200,
    },
    {
      name: "Liam Wilson",
      email: "liam.wilson@skillquest.com",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
      streak_count: 4,
      total_xp: 1150,
      level: 3,
      weekly_xp: 290,
      monthly_xp: 850,
    },
  ];

  const otherStudents = [];
  for (const s of studentProfiles) {
    const studentUser = await prisma.user.create({
      data: {
        name: s.name,
        email: s.email,
        password_hash: passwordHashStudent,
        role: "STUDENT",
        avatar: s.avatar,
        streak_count: s.streak_count,
        profile: {
          create: {
            college: "Apex Institute of Technology",
            course: "Information Technology",
            year: "4th Year",
            bio: "Coding every day, leveling up my tech stack on SkillQuest!",
          },
        },
        points: {
          create: [{ points: s.total_xp, reason: "Course & Assessment Activity" }],
        },
        leaderboard_entry: {
          create: {
            total_xp: s.total_xp,
            level: s.level,
            weekly_xp: s.weekly_xp,
            monthly_xp: s.monthly_xp,
          },
        },
      },
    });
    otherStudents.push(studentUser);
  }

  // Set Alex's leaderboard entry
  await prisma.leaderboard.create({
    data: {
      user_id: demoStudent.user_id,
      total_xp: 750,
      level: 3,
      weekly_xp: 450,
      monthly_xp: 750,
      rank: 5,
    },
  });

  // Re-rank leaderboard
  const allLeaderboard = await prisma.leaderboard.findMany({
    orderBy: { total_xp: "desc" },
  });
  for (let i = 0; i < allLeaderboard.length; i++) {
    await prisma.leaderboard.update({
      where: { leaderboard_id: allLeaderboard[i].leaderboard_id },
      data: { rank: i + 1 },
    });
  }
  console.log("✅ Created Users & Leaderboard.");

  // 4. Create Courses, Modules, Quizzes, Questions, and Challenges
  // Course 1: Full-Stack Web Development
  const webCourse = await prisma.course.create({
    data: {
      skill_id: skills["Web Development"].skill_id,
      title: "Modern Full-Stack Development with React 19 & Node.js",
      description: "Master modern component architecture, state management, Express REST APIs, JWT authentication, and full-stack deployment.",
      level: "INTERMEDIATE",
      duration: "18 Hours",
      instructor: "Dr. Sarah Jenkins",
      rating: 4.9,
      thumbnail: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=600&auto=format&fit=crop&q=80",
    },
  });

  // Module 1 of Web Dev
  const webMod1 = await prisma.module.create({
    data: {
      course_id: webCourse.course_id,
      title: "Modern React 19: Component Patterns, Hooks & State",
      content_type: "INTERACTIVE_LESSON",
      order_index: 1,
      duration: "35 mins",
      content: `### Welcome to Modern React 19!

React is the world's most widely adopted library for building dynamic user interfaces. In this module, we explore how functional components, hooks, and clean state design make frontend code maintainable, scalable, and responsive.

#### Core Pillars of React 19:
1. **Declarative UI**: Instead of mutating the DOM directly with imperious steps, describe what the UI should look like for a given state.
2. **Hook Primaries**:
   - \`useState\`: Encapsulates local state values and trigger automatic renders upon changes.
   - \`useEffect\`: Synchronizes side effects like API requests, timer intervals, or local storage.
   - \`useMemo\` & \`useCallback\`: Optimizes computation performance and memoizes callbacks across renders.
3. **Component Reusability**: Breaking complex dashboards down into clean, composable cards, pills, buttons, and layouts.

\`\`\`jsx
import React, { useState } from 'react';

export function Counter() {
  const [count, setCount] = useState(0);

  return (
    <div className="p-4 border rounded-xl bg-slate-900 text-white">
      <h3 className="text-xl font-bold">XP Counter: {count}</h3>
      <button 
        onClick={() => setCount(prev => prev + 10)}
        className="mt-3 px-4 py-2 bg-indigo-600 rounded-lg hover:bg-indigo-500 font-semibold transition"
      >
        +10 Bonus XP
      </button>
    </div>
  );
}
\`\`\`

#### Key Takeaways:
- Never mutate state directly; always use the setter function or functional updates.
- Keep state as close to where it's needed as possible to minimize unnecessary tree re-renders.
`,
    },
  });

  // Quiz for Module 1
  const webQuiz1 = await prisma.quiz.create({
    data: {
      module_id: webMod1.module_id,
      title: "React 19 Hooks & State Mastery Quiz",
      time_limit: 240, // 4 minutes
      xp_reward: 100,
      questions: {
        create: [
          {
            question_text: "What is the primary benefit of React's Virtual DOM?",
            options: [
              "It directly translates JSX into machine code",
              "It minimizes expensive direct browser DOM manipulations through efficient reconciliation",
              "It eliminates the need for JavaScript in modern browsers",
              "It automatically backs up component state to local storage",
            ],
            correct_option: 1,
            explanation: "The Virtual DOM allows React to compute minimal diffs in memory and only patch the exact DOM nodes that changed.",
          },
          {
            question_text: "Which hook should you use to run code when a component mounts and clean it up when it unmounts?",
            options: ["useMemo", "useRef", "useEffect", "useReducer"],
            correct_option: 2,
            explanation: "useEffect accepts an effect callback and an optional cleanup function that executes on unmount or before the next execution.",
          },
          {
            question_text: "What happens if you mutate state directly without calling the setter function?",
            options: [
              "React will immediately throw a compiler error",
              "React will not detect the change, and the component UI will not re-render",
              "The browser will reload automatically",
              "The entire application cache is wiped",
            ],
            correct_option: 1,
            explanation: "React relies on referential checks from the setter function to schedule re-renders. Direct mutation breaks reactivity.",
          },
          {
            question_text: "When should you use the functional updater pattern e.g., setCount(prev => prev + 1)?",
            options: [
              "Only when dealing with string states",
              "Whenever the new state depends directly on the previous state value to avoid stale closures",
              "Only in Class components",
              "It is deprecated in modern React",
            ],
            correct_option: 1,
            explanation: "Functional updates ensure you are always working with the most recent state value, preventing race conditions and stale closures.",
          },
        ],
      },
    },
  });

  // Challenge for Module 1
  await prisma.challenge.create({
    data: {
      module_id: webMod1.module_id,
      title: "Array Filtering & Dynamic Item Counter",
      description: `Implement a JavaScript function \`filterAndCountSkills(skills, category)\` that takes an array of skill objects and a target category.
The function must return an object with two properties:
1. \`count\`: The total number of skills matching the category.
2. \`names\`: An array of matching skill names in alphabetical order.

**Example**:
\`\`\`javascript
const skills = [
  { name: "React", category: "Frontend" },
  { name: "PostgreSQL", category: "Database" },
  { name: "Vue", category: "Frontend" }
];
filterAndCountSkills(skills, "Frontend");
// Expected: { count: 2, names: ["React", "Vue"] }
\`\`\``,
      starter_code: `function filterAndCountSkills(skills, category) {
  // Your code here
  const filtered = skills.filter(s => s.category === category);
  const names = filtered.map(s => s.name).sort();
  return {
    count: filtered.length,
    names: names
  };
}

// Do not remove this export
module.exports = { filterAndCountSkills };`,
      test_cases: [
        {
          input: '([{"name":"React","category":"Frontend"},{"name":"Postgres","category":"Database"},{"name":"Vue","category":"Frontend"}], "Frontend")',
          expected: '{"count":2,"names":["React","Vue"]}',
        },
        {
          input: '([{"name":"Docker","category":"Cloud"},{"name":"Kubernetes","category":"Cloud"}], "Cloud")',
          expected: '{"count":2,"names":["Docker","Kubernetes"]}',
        },
        {
          input: '([{"name":"Python","category":"AI"}], "DevOps")',
          expected: '{"count":0,"names":[]}',
        },
      ],
      points: 150,
      difficulty: "BEGINNER",
    },
  });

  // Module 2 of Web Dev
  const webMod2 = await prisma.module.create({
    data: {
      course_id: webCourse.course_id,
      title: "Building Scalable REST APIs with Express & Middleware",
      content_type: "INTERACTIVE_LESSON",
      order_index: 2,
      duration: "40 mins",
      content: `### Building Production-Grade REST APIs

A well-architected backend API serves as the backbone of any full-stack platform. In this module, we dissect Express middleware architectures, error boundaries, request sanitization, and structured responses.

#### The Middleware Lifecycle:
Express processes incoming HTTP requests in a pipeline. Each middleware can inspect or modify the request (\`req\`), build the response (\`res\`), or pass control to the next handler with \`next()\`.

\`\`\`javascript
const express = require('express');
const app = express();

// Global JSON parser middleware
app.use(express.json());

// Custom auth middleware
const requireAuth = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    return res.status(401).json({ success: false, message: "Unauthorized access" });
  }
  // Validate token...
  next();
};

app.get('/api/skills', requireAuth, (req, res) => {
  res.json({ success: true, data: [] });
});
\`\`\`

#### Best Practices for REST Endpoints:
1. **Use correct HTTP status codes**: 200 OK, 201 Created, 400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found, 500 Internal Error.
2. **Standardize JSON envelopes**: Keep all responses uniform with \`{ success: boolean, data?: any, message?: string }\`.
3. **Centralized Error Handling**: Implement a final 4-argument error handler \`(err, req, res, next)\` to catch unhandled rejections cleanly without crashing the server process.
`,
    },
  });

  // Quiz for Module 2
  await prisma.quiz.create({
    data: {
      module_id: webMod2.module_id,
      title: "REST APIs & Express Architecture Quiz",
      time_limit: 240,
      xp_reward: 100,
      questions: {
        create: [
          {
            question_text: "What must you call inside an Express middleware to forward execution to the next handler?",
            options: ["continue()", "next()", "proceed()", "return true"],
            correct_option: 1,
            explanation: "Calling next() tells Express to invoke the subsequent middleware in the request pipeline.",
          },
          {
            question_text: "Which HTTP status code signifies that a resource was successfully created on the server?",
            options: ["200 OK", "201 Created", "204 No Content", "301 Moved Permanently"],
            correct_option: 1,
            explanation: "HTTP 201 Created is the standard response after a successful POST request creating a new record.",
          },
          {
            question_text: "How does Express identify a global error-handling middleware function?",
            options: [
              "By using app.error()",
              "By defining a function with exactly four parameters: (err, req, res, next)",
              "By placing it at the very top of server.js",
              "By naming the function errorHandler",
            ],
            correct_option: 1,
            explanation: "Express inspects the arity (number of arguments) of middleware callbacks. Exactly four parameters indicates an error handler.",
          },
        ],
      },
    },
  });

  // Challenge for Module 2
  await prisma.challenge.create({
    data: {
      module_id: webMod2.module_id,
      title: "API Payload Validator & Sanitize Function",
      description: `Write a function \`validateUserPayload(payload)\` that inspects a student registration payload.
Requirements:
1. \`name\` must be a non-empty string with at least 3 characters.
2. \`email\` must contain '@' and '.'
3. \`password\` must have at least 6 characters.

Return \`{ valid: true }\` if all checks pass.
Otherwise, return \`{ valid: false, error: "<specific reason>" }\` (e.g. "Invalid name", "Invalid email", or "Weak password").`,
      starter_code: `function validateUserPayload(payload) {
  if (!payload.name || typeof payload.name !== 'string' || payload.name.trim().length < 3) {
    return { valid: false, error: "Invalid name" };
  }
  if (!payload.email || typeof payload.email !== 'string' || !payload.email.includes('@') || !payload.email.includes('.')) {
    return { valid: false, error: "Invalid email" };
  }
  if (!payload.password || typeof payload.password !== 'string' || payload.password.length < 6) {
    return { valid: false, error: "Weak password" };
  }
  return { valid: true };
}

module.exports = { validateUserPayload };`,
      test_cases: [
        {
          input: '({"name":"Alex","email":"alex@example.com","password":"secret123"})',
          expected: '{"valid":true}',
        },
        {
          input: '({"name":"Al","email":"alex@example.com","password":"secret123"})',
          expected: '{"valid":false,"error":"Invalid name"}',
        },
        {
          input: '({"name":"Alex","email":"notanemail","password":"secret123"})',
          expected: '{"valid":false,"error":"Invalid email"}',
        },
        {
          input: '({"name":"Alex","email":"alex@example.com","password":"123"})',
          expected: '{"valid":false,"error":"Weak password"}',
        },
      ],
      points: 150,
      difficulty: "INTERMEDIATE",
    },
  });

  // Module 3 of Web Dev
  await prisma.module.create({
    data: {
      course_id: webCourse.course_id,
      title: "Relational Modeling with PostgreSQL & Prisma ORM",
      content_type: "INTERACTIVE_LESSON",
      order_index: 3,
      duration: "45 mins",
      content: `### Relational Databases & Modern ORMs

PostgreSQL is one of the most reliable, feature-rich relational database systems in the world. Combining PostgreSQL with Prisma ORM gives full-stack developers type safety, automatic migrations, and declarative relation modeling.

#### Core Relational Concepts:
- **Primary Key (PK)**: Unique identifier for each tuple in a table.
- **Foreign Key (FK)**: References the primary key of another table to maintain referential integrity.
- **Cascading Rules**: Defining \`onDelete: Cascade\` guarantees clean deletions without leaving orphan records.
- **Indexes**: Boost lookup performance on frequently queried columns (such as user email or course skill_id).
`,
    },
  });

  // Course 2: Data Structures & Algorithms
  const dsaCourse = await prisma.course.create({
    data: {
      skill_id: skills["Data Structures & Algorithms"].skill_id,
      title: "Data Structures & Algorithmic Problem Solving",
      description: "Master array algorithms, sliding window, two-pointer techniques, trees, graph traversal, and dynamic programming.",
      level: "INTERMEDIATE",
      duration: "24 Hours",
      instructor: "Prof. Kenneth Brooks",
      rating: 4.8,
      thumbnail: "https://images.unsplash.com/photo-1516116211227-bbc14d59f77f?w=600&auto=format&fit=crop&q=80",
    },
  });

  const dsaMod1 = await prisma.module.create({
    data: {
      course_id: dsaCourse.course_id,
      title: "Asymptotic Analysis & Two-Pointer Techniques",
      content_type: "INTERACTIVE_LESSON",
      order_index: 1,
      duration: "30 mins",
      content: `### Asymptotic Complexity & Two-Pointer Patterns

Understanding Big-O notation is essential for engineering scalable applications. Two-pointer techniques reduce quadratic $O(N^2)$ brute-force solutions down to linear $O(N)$ time complexity.
`,
    },
  });

  await prisma.quiz.create({
    data: {
      module_id: dsaMod1.module_id,
      title: "Big-O & Algorithmic Analysis Quiz",
      time_limit: 180,
      xp_reward: 100,
      questions: {
        create: [
          {
            question_text: "What is the worst-case time complexity of binary search on a sorted array?",
            options: ["O(1)", "O(log N)", "O(N)", "O(N log N)"],
            correct_option: 1,
            explanation: "Binary search halves the search space in each iteration, resulting in O(log N) operations.",
          },
          {
            question_text: "Which data structure follows a First-In, First-Out (FIFO) access order?",
            options: ["Stack", "Queue", "Heap", "Binary Tree"],
            correct_option: 1,
            explanation: "A Queue operates strictly on FIFO principles: items are added at the rear and removed from the front.",
          },
        ],
      },
    },
  });

  await prisma.challenge.create({
    data: {
      module_id: dsaMod1.module_id,
      title: "Two Sum Problem",
      description: `Given an array of integers \`nums\` and an integer \`target\`, return the indices of the two numbers such that they add up to \`target\`.
Assume that each input will have exactly one solution, and you may not use the same element twice. Return the indices sorted in ascending order.`,
      starter_code: `function twoSum(nums, target) {
  const map = new Map();
  for (let i = 0; i < nums.length; i++) {
    const complement = target - nums[i];
    if (map.has(complement)) {
      return [map.get(complement), i];
    }
    map.set(nums[i], i);
  }
  return [];
}

module.exports = { twoSum };`,
      test_cases: [
        {
          input: '([2, 7, 11, 15], 9)',
          expected: '[0,1]',
        },
        {
          input: '([3, 2, 4], 6)',
          expected: '[1,2]',
        },
        {
          input: '([3, 3], 6)',
          expected: '[0,1]',
        },
      ],
      points: 150,
      difficulty: "BEGINNER",
    },
  });

  // Course 3: Database Systems
  const dbCourse = await prisma.course.create({
    data: {
      skill_id: skills["Database Systems"].skill_id,
      title: "Production PostgreSQL & Query Optimization",
      description: "Deep dive into PostgreSQL indexing, EXPLAIN ANALYZE, transactions, foreign keys, and normalized schema architecture.",
      level: "ADVANCED",
      duration: "14 Hours",
      instructor: "Elena Rostova, Principal Architect",
      rating: 4.9,
      thumbnail: "https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=600&auto=format&fit=crop&q=80",
    },
  });

  const dbMod1 = await prisma.module.create({
    data: {
      course_id: dbCourse.course_id,
      title: "Indexes, B-Trees & Query Optimization",
      content_type: "INTERACTIVE_LESSON",
      order_index: 1,
      duration: "35 mins",
      content: `### How Database Indexes Work

PostgreSQL uses B-Tree indexes by default. Indexes speed up SELECT queries with WHERE and ORDER BY clauses from $O(N)$ sequential table scans down to $O(\log N)$ logarithmic tree lookups.
`,
    },
  });

  await prisma.quiz.create({
    data: {
      module_id: dbMod1.module_id,
      title: "PostgreSQL Indexing & Optimization Quiz",
      time_limit: 180,
      xp_reward: 100,
      questions: {
        create: [
          {
            question_text: "Which SQL clause is used to examine the execution plan of a query in PostgreSQL?",
            options: ["SHOW PLAN", "EXPLAIN ANALYZE", "DESCRIBE QUERY", "TRACE EXECUTION"],
            correct_option: 1,
            explanation: "EXPLAIN ANALYZE runs the statement and displays actual run times, total cost, and index usage.",
          },
        ],
      },
    },
  });

  // Course 4: Cloud & DevOps
  await prisma.course.create({
    data: {
      skill_id: skills["Cloud Computing & DevOps"].skill_id,
      title: "Docker & Kubernetes for Cloud Engineers",
      description: "Build, containerize, and orchestrate scalable applications with Docker, Docker Compose, and Kubernetes.",
      level: "INTERMEDIATE",
      duration: "16 Hours",
      instructor: "David Miller, Cloud DevOps Lead",
      rating: 4.8,
      thumbnail: "https://images.unsplash.com/photo-1607799279861-4dd421887fb3?w=600&auto=format&fit=crop&q=80",
    },
  });

  // Course 5: UI/UX Design
  await prisma.course.create({
    data: {
      skill_id: skills["UI/UX Design"].skill_id,
      title: "Design Systems & High-Fidelity UI Prototyping",
      description: "Create stunning user experiences with Figma, atomic design principles, typography scales, and accessible color palettes.",
      level: "BEGINNER",
      duration: "12 Hours",
      instructor: "Mia Thorne, Product Designer",
      rating: 4.7,
      thumbnail: "https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?w=600&auto=format&fit=crop&q=80",
    },
  });

  // Enroll demo student Alex into Courses & complete initial progress
  await prisma.enrollment.create({
    data: {
      user_id: demoStudent.user_id,
      course_id: webCourse.course_id,
      status: "IN_PROGRESS",
    },
  });

  await prisma.enrollment.create({
    data: {
      user_id: demoStudent.user_id,
      course_id: dsaCourse.course_id,
      status: "ENROLLED",
    },
  });

  // Mark Module 1 of Web Dev completed for Alex
  await prisma.progress.create({
    data: {
      user_id: demoStudent.user_id,
      module_id: webMod1.module_id,
      progress_percentage: 100,
      status: "COMPLETED",
      completed_at: new Date(),
    },
  });

  // Record quiz attempt for Alex
  await prisma.quizAttempt.create({
    data: {
      quiz_id: webQuiz1.quiz_id,
      user_id: demoStudent.user_id,
      score: 4,
      total_questions: 4,
      xp_earned: 100,
      passed: true,
    },
  });

  console.log("🎉 Seeding completed successfully!");
}

main()
  .catch((e) => {
    console.error("❌ Seeding error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });