import React, { useState } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import XPModal from "./components/XPModal";

// Pages
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Skills from "./pages/Skills";
import Courses from "./pages/Courses";
import CourseDetails from "./pages/CourseDetails";
import Classroom from "./pages/Classroom";
import QuizView from "./pages/QuizView";
import ChallengeView from "./pages/ChallengeView";
import Achievements from "./pages/Achievements";
import Leaderboard from "./pages/Leaderboard";
import Analytics from "./pages/Analytics";
import Profile from "./pages/Profile";
import AISkillGap from "./pages/AISkillGap";
import AdminDashboard from "./pages/AdminDashboard";

function MainApp() {
  const { isAuthenticated, loading, refreshUser } = useAuth();
  const [currentTab, setCurrentTab] = useState("dashboard");

  // Selection states for deep views
  const [selectedCourseId, setSelectedCourseId] = useState(null);
  const [selectedModuleId, setSelectedModuleId] = useState(null);
  const [selectedQuizId, setSelectedQuizId] = useState(null);
  const [selectedChallengeId, setSelectedChallengeId] = useState(null);
  const [skillFilter, setSkillFilter] = useState("");

  // XP Celebration Modal
  const [xpModalData, setXpModalData] = useState(null);

  const handleRewardXP = (reward) => {
    setXpModalData(reward);
    if (refreshUser) refreshUser();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-400">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs font-bold tracking-wider uppercase text-indigo-400">
            Initializing SkillQuest Engine...
          </p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Login onLoginSuccess={() => setCurrentTab("dashboard")} />;
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-indigo-500 selection:text-white">
      {/* Top persistent Navbar */}
      <Navbar currentTab={currentTab} onNavigate={(tab) => setCurrentTab(tab)} />

      {/* Main Layout Body */}
      <div className="flex-1 flex">
        {/* Persistent Sidebar */}
        <Sidebar currentTab={currentTab} onNavigate={(tab) => setCurrentTab(tab)} />

        {/* Content View Container */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto max-w-7xl mx-auto w-full">
          {currentTab === "dashboard" && (
            <Dashboard
              onNavigate={(tab) => setCurrentTab(tab)}
              onSelectCourse={(id) => {
                setSelectedCourseId(id);
                setCurrentTab("courseDetails");
              }}
              onSelectModule={(id) => {
                setSelectedModuleId(id);
                setCurrentTab("classroom");
              }}
            />
          )}

          {currentTab === "skills" && (
            <Skills
              onNavigate={(tab) => setCurrentTab(tab)}
              onFilterCoursesBySkill={(skillId) => {
                setSkillFilter(skillId);
                setCurrentTab("courses");
              }}
            />
          )}

          {currentTab === "courses" && (
            <Courses
              initialSkillFilter={skillFilter}
              onNavigate={(tab) => setCurrentTab(tab)}
              onSelectCourse={(id) => {
                setSelectedCourseId(id);
                setCurrentTab("courseDetails");
              }}
              onSelectModule={(id) => {
                setSelectedModuleId(id);
                setCurrentTab("classroom");
              }}
            />
          )}

          {currentTab === "courseDetails" && (
            <CourseDetails
              courseId={selectedCourseId}
              onBack={() => setCurrentTab("courses")}
              onNavigate={(tab) => setCurrentTab(tab)}
              onSelectModule={(id) => {
                setSelectedModuleId(id);
                setCurrentTab("classroom");
              }}
            />
          )}

          {currentTab === "classroom" && (
            <Classroom
              moduleId={selectedModuleId}
              onBack={() => setCurrentTab("courseDetails")}
              onNavigate={(tab) => setCurrentTab(tab)}
              onSelectQuiz={(qId) => {
                setSelectedQuizId(qId);
                setCurrentTab("quiz");
              }}
              onSelectChallenge={(cId) => {
                setSelectedChallengeId(cId);
                setCurrentTab("challenges");
              }}
              onRewardXP={handleRewardXP}
            />
          )}

          {currentTab === "quiz" && (
            <QuizView
              quizId={selectedQuizId}
              onBack={() => setCurrentTab(selectedModuleId ? "classroom" : "dashboard")}
              onNavigate={(tab) => setCurrentTab(tab)}
              onRewardXP={handleRewardXP}
            />
          )}

          {currentTab === "challenges" && (
            <ChallengeView
              challengeId={selectedChallengeId}
              onBack={() => setCurrentTab(selectedModuleId ? "classroom" : "dashboard")}
              onRewardXP={handleRewardXP}
            />
          )}

          {currentTab === "achievements" && <Achievements />}

          {currentTab === "leaderboard" && <Leaderboard />}

          {currentTab === "analytics" && <Analytics />}

          {currentTab === "profile" && <Profile />}

          {currentTab === "ai" && (
            <AISkillGap
              onNavigate={(tab) => setCurrentTab(tab)}
              onSelectCourse={(id) => {
                setSelectedCourseId(id);
                setCurrentTab("courseDetails");
              }}
            />
          )}

          {currentTab === "admin" && <AdminDashboard />}
        </main>
      </div>

      {/* Gamification Celebration Confetti Modal */}
      <XPModal
        isOpen={!!xpModalData}
        onClose={() => setXpModalData(null)}
        data={xpModalData}
      />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}