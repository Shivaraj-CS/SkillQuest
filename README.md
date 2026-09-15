# SkillQuest ⚔️
### A Gamified Student Skill Development and Learning Management Platform

SkillQuest is a full-stack, gamified student skill development and learning management platform designed to help students learn, practice, track, and improve their technical and professional skills through an engaging digital environment.

Combining standard Learning Management System (LMS) features with rich gamification mechanics—including Experience Points (XP), dynamic leveling tiers, streak tracking, unlockable badges, interactive quizzes, in-browser practical coding quests, competitive leaderboards, progress analytics, and AI-powered skill-gap recommendations.

---

## 🏛️ System Architecture

SkillQuest is organized into separate `frontend` and `backend` modules:

```mermaid
graph TD
    User["Student / Administrator"]
    Frontend["Frontend (React 19 + Vite + Tailwind CSS)"]
    Backend["Backend API (Node.js + Express REST API)"]
    Gamify["Gamification Engine (XP, Levels, Badges, Streaks)"]
    Assess["Assessment Engine (MCQs & Code Sandbox)"]
    Postgres[("PostgreSQL 18 Relational Database (Prisma ORM)")]

    User <-->|Browser UI| Frontend
    Frontend <-->|REST APIs / Bearer JWT| Backend
    Backend --> Gamify
    Backend --> Assess
    Gamify --> Postgres
    Assess --> Postgres
    Backend --> Postgres
```

---

## 📁 Project Structure

```text
SkillQuest/
├── backend/                  # Node.js & Express REST API
│   ├── prisma/
│   │   ├── schema.prisma     # 17 Relational Database Models
│   │   └── seed.js           # Comprehensive Seed Data Script
│   ├── src/
│   │   ├── config/           # Database & Prisma Configuration
│   │   ├── middleware/       # JWT Auth & Role-Based Access Control
│   │   ├── routes/           # Modular REST API Routes (Auth, Skills, Courses, Quizzes, etc.)
│   │   ├── services/         # Gamification & XP Calculation Services
│   │   └── server.js         # Express App Entrypoint
│   └── package.json
│
├── frontend/                 # React 19 SPA with Tailwind CSS
│   ├── src/
│   │   ├── components/       # Navbar, Sidebar, XP Celebration Modal
│   │   ├── context/          # AuthContext & Session Management
│   │   ├── pages/            # 12 Interactive Views (Dashboard, Skills, Quizzes, Admin, etc.)
│   │   ├── services/         # Centralized API Fetch Client
│   │   ├── App.jsx           # Main App & Router
│   │   └── index.css         # Tailwind Styling & Design System
│   ├── vite.config.js
│   └── package.json
│
├── test-backend.js           # Automated End-to-End API Integration Suite
├── package.json              # Root Orchestration Scripts
└── README.md                 # Complete Platform Documentation
```

---

## 🗄️ Database Schema Design (PostgreSQL + Prisma)

SkillQuest implements all 17 relational entities specified in the design requirements:

| Entity | Primary Key | Key Attributes | Purpose |
| :--- | :--- | :--- | :--- |
| **`Users`** | `user_id` | `name`, `email`, `password_hash`, `role`, `streak_count`, `last_active` | Core student & administrator accounts |
| **`Student_Profile`** | `profile_id` | `user_id` (FK), `college`, `course`, `year`, `bio` | Extended student demographic details |
| **`Skills`** | `skill_id` | `name`, `description`, `icon`, `category` | Technical & professional skill categories |
| **`User_Skills`** | `user_skill_id`| `user_id` (FK), `skill_id` (FK), `level` | Links students to tracked skills & targets |
| **`Courses`** | `course_id` | `skill_id` (FK), `title`, `description`, `level`, `duration`, `rating` | Certified learning curricula |
| **`Enrollments`** | `enrollment_id`| `user_id` (FK), `course_id` (FK), `status`, `completed_at` | Student course enrollments & progress state |
| **`Modules`** | `module_id` | `course_id` (FK), `title`, `duration`, `content`, `order_index` | Structured learning modules within courses |
| **`Quizzes`** | `quiz_id` | `module_id` (FK), `title`, `time_limit`, `xp_reward` | Timed knowledge assessment quizzes |
| **`Questions`** | `question_id` | `quiz_id` (FK), `question_text`, `options`, `correct_option` | Multiple-choice questions with explanations |
| **`Quiz_Attempts`** | `attempt_id` | `quiz_id` (FK), `user_id` (FK), `score`, `xp_earned`, `passed` | Quiz submission logs and student scores |
| **`Challenges`** | `challenge_id`| `module_id` (FK), `title`, `starter_code`, `test_cases`, `points` | Practical coding & problem solving quests |
| **`Challenge_Attempts`**| `attempt_id`| `challenge_id` (FK), `user_id` (FK), `submitted_code`, `status`| Code submissions & sandbox evaluation results |
| **`Progress`** | `progress_id`| `user_id` (FK), `module_id` (FK), `progress_percentage`, `status` | Module-level completion tracking |
| **`User_Points`** | `point_id` | `user_id` (FK), `points`, `reason`, `created_at` | XP transaction ledger |
| **`Badges`** | `badge_id` | `name`, `description`, `points_required`, `condition_type` | Achievements & milestone definitions |
| **`User_Badges`** | `user_badge_id`| `user_id` (FK), `badge_id` (FK), `earned_at` | Badges awarded to students |
| **`Leaderboard`** | `leaderboard_id`| `user_id` (FK), `rank`, `total_xp`, `level`, `weekly_xp` | Real-time global ranking table |

---

## ⚡ Quickstart Guide

### 1. Prerequisites
- Node.js (v18+)
- PostgreSQL 18 (Running locally or via Docker)

### 2. Environment Setup
The database connection string is pre-configured in `backend/.env`:
```env
PORT=5000
DATABASE_URL="postgresql://postgres:harsha@040526@localhost:5432/skillquest"
JWT_SECRET="skillquest_super_secret_jwt_key_2026_gamified_learning_platform"
CLIENT_URL="http://localhost:5173"
NODE_ENV="development"
```

### 3. Run Database Migrations & Seed
```bash
npm run seed
```

### 4. Start Development Servers (Concurrent)
Launch both backend and frontend simultaneously with a single command from the project root:
```bash
npm run dev
```
- **Frontend App**: `http://localhost:5173`
- **Backend REST API**: `http://localhost:5000`

---

## 🔑 Demo Credentials (1-Click Login Available)

| Account | Email | Password | Role | Description |
| :--- | :--- | :--- | :--- | :--- |
| **Demo Student** | `student@skillquest.com` | `student123` | `STUDENT` | Alex Morgan (Level 4 Practitioner, Active 5-day streak, Enrolled courses, Earned badges) |
| **Demo Admin** | `admin@skillquest.com` | `admin123` | `ADMIN` | Prof. Eleanor Vance (Platform KPIs, User role management, Course & Quiz management) |

*(Instant 1-Click login buttons are also prominently featured on the Login screen!)*

---

## 🎮 Core Platform Features

1. **Gamified Student Dashboard**: Live daily streak flame counter, XP bar with progress to next level, active courses with quick-resume buttons, and recent badges.
2. **Skill Selection & Paths**: Discover technical disciplines (Web Development, DSA, Databases, Cloud & DevOps, UI/UX, AI, Cybersecurity) and track learning targets.
3. **Interactive Classroom & Modules**: Distraction-free module reader with rich syntax-highlighted code snippets, completion tracking (+100 XP), and syllabus navigation.
4. **Timed MCQ Quiz Engine**: Module quizzes with live countdown timers, question progress counters, instant grading, answer explanations, and celebratory confetti rewards.
5. **Practical Coding Quest Sandbox**: In-browser code editor, sandbox test runner, pass/fail test case outputs, and automatic XP awarding upon passing.
6. **Badges & Level Ladder**: 10+ unlockable achievement badges (First Quest, Quiz Whiz, Code Warrior, Streak Igniter, Course Conqueror, XP Titan) with dynamic unlock triggers and XP transaction ledger.
7. **Competitive Leaderboard**: Top 3 podium display (Gold, Silver, Bronze) with period filters (Weekly, Monthly, All-Time) and highlighted student ranking row.
8. **Progress Analytics (Recharts)**: Interactive visualizations of weekly XP velocity, course completion percentages, quiz accuracy rates, and skill distribution.
9. **AI Skill-Gap Analyzer**: Benchmark student competencies against industry targets (Full-Stack Engineer, Data Scientist, DevOps Architect, Product Designer), identify missing skills, and receive tailored course recommendations.
10. **Administrative Management Portal**: Platform-wide KPIs, user management (promote/demote/delete), course creator, module editor, and quiz builder.

---

## 🧪 Automated Testing

Run the full end-to-end integration test suite exercising all 14 API endpoints:
```bash
node test-backend.js
```
Expected output:
```text
✔ Health Check: PASS
✔ Student Login & JWT: PASS
✔ Skills & Courses: PASS
✔ Quiz Assessment Engine: PASS
✔ Practical Challenge Sandbox: PASS
✔ Gamification & Badges: PASS
✔ Leaderboard & Podium: PASS
✔ Progress Analytics: PASS
✔ AI Skill-Gap Analyzer: PASS
✔ Admin Platform Metrics: PASS
✨ ALL 14 BACKEND INTEGRATION TESTS PASSED WITH 100% SUCCESS!
```