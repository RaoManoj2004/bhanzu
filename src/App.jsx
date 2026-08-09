import React, { useState, useEffect, useRef, useCallback } from 'react';
import Header from './components/Header';
import LandingPage from './components/LandingPage';
import AssessmentScreen from './components/AssessmentScreen';
import ResultsScreen from './components/ResultsScreen';
import DashboardScreen from './components/DashboardScreen';
import SaveSuccessModal from './components/SaveSuccessModal';

import { GRADES, getSubjectConfig } from './data/subjectConfig';
import { buildMathPaper } from './data/mathQuestions';
import { buildEnglishPaper } from './data/englishQuestions';
import { calculateReport } from './utils/scoring';
import { saveSession, loadSession, clearSession, saveReportToLocal } from './utils/storage';

const MAX_SESSION_SECONDS = 300;

function parseHashRoute() {
  const raw = window.location.hash.replace(/^#\/?/, '').split('?')[0].toLowerCase();
  return raw || 'landing';
}

export default function App() {
  const [route, setRoute] = useState(parseHashRoute);
  const [viewState, setViewState] = useState("landing"); // "landing" | "assessment" | "result"
  const [session, setSession] = useState(null);
  const [report, setReport] = useState(null);
  const [showSaveToast, setShowSaveToast] = useState(false);

  const activeSessionRef = useRef(null);
  const isSubmittingRef = useRef(false);

  // Sync ref with session state
  useEffect(() => {
    activeSessionRef.current = session;
  }, [session]);

  // Check existing session on boot
  useEffect(() => {
    const existing = loadSession();
    if (existing) {
      const elapsed = Math.floor((Date.now() - existing.startedAt) / 1000);
      if (elapsed >= MAX_SESSION_SECONDS) {
        clearSession();
        return;
      }
      activeSessionRef.current = existing;
      setSession(existing);
      setViewState("assessment");
    }
  }, []);

  // Hash route change listener
  useEffect(() => {
    const handleHashChange = () => {
      setRoute(parseHashRoute());
    };
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  const navigateToHash = (newHash) => {
    window.location.hash = newHash;
  };

  const handleStartAssessment = ({ subject = "math", studentName, parentName, grade, difficulty }) => {
    const gradeIdx = Math.max(0, GRADES.indexOf(grade));

    // Separate paper generators for Math vs English (Requirement 8)
    const questions = subject === "english"
      ? buildEnglishPaper(gradeIdx, difficulty)
      : buildMathPaper(gradeIdx, difficulty);

    const newSession = {
      subject,
      studentName,
      parentName,
      grade,
      difficulty,
      questions,
      answers: {},
      current: 0,
      startedAt: Date.now()
    };

    isSubmittingRef.current = false;
    activeSessionRef.current = newSession;
    setSession(newSession);
    saveSession(newSession);
    setReport(null);
    setViewState("assessment");
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePersistSession = useCallback(({ current, answers }) => {
    const currentSession = activeSessionRef.current;
    if (!currentSession) return;
    if (currentSession.current === current && currentSession.answers === answers) return;

    const updated = {
      ...currentSession,
      current,
      answers
    };
    activeSessionRef.current = updated;
    setSession(updated);
    saveSession(updated);
  }, []);

  const handleSubmitAssessment = useCallback((finalAnswers) => {
    const currentSession = activeSessionRef.current;
    if (!currentSession || isSubmittingRef.current) return;
    isSubmittingRef.current = true;

    const elapsed = Math.min(
      MAX_SESSION_SECONDS,
      Math.max(0, Math.floor((Date.now() - currentSession.startedAt) / 1000))
    );

    const calculatedReport = calculateReport({
      studentName: currentSession.studentName,
      parentName: currentSession.parentName,
      grade: currentSession.grade,
      difficulty: currentSession.difficulty,
      questions: currentSession.questions,
      answers: finalAnswers,
      timeTakenSeconds: elapsed,
      subject: currentSession.subject || "math"
    });

    clearSession();
    setReport(calculatedReport);
    setViewState("result");
    saveReportToLocal(calculatedReport);

    setShowSaveToast(true);
    setTimeout(() => setShowSaveToast(false), 2800);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleRestart = () => {
    clearSession();
    isSubmittingRef.current = false;
    activeSessionRef.current = null;
    setSession(null);
    setReport(null);
    setViewState("landing");
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Determine active subject branding
  const activeSubjectId = session?.subject || report?.subject || (route.includes("english") ? "english" : "math");

  // Router view logic
  const renderContent = () => {
    if (route === "dashboard" || route === "math-dashboard") {
      return (
        <DashboardScreen
          defaultSubjectFilter={route === "math-dashboard" ? "math" : "All"}
          onBack={() => navigateToHash("#/")}
        />
      );
    }

    if (route === "english-dashboard") {
      return (
        <DashboardScreen
          defaultSubjectFilter="english"
          onBack={() => navigateToHash("#/")}
        />
      );
    }

    // Main flows
    if (viewState === "assessment" && session) {
      return (
        <AssessmentScreen
          session={session}
          onSubmit={handleSubmitAssessment}
          onPersist={handlePersistSession}
        />
      );
    }

    if (viewState === "result" && report) {
      return (
        <ResultsScreen
          report={report}
          onRestart={handleRestart}
          onOpenDashboard={() => navigateToHash("#/dashboard")}
        />
      );
    }

    // Default Landing / Flow choice
    const initialSubject = route.includes("english") ? "english" : "math";
    return (
      <LandingPage
        initialSubject={initialSubject}
        onStart={handleStartAssessment}
        onOpenDashboard={() => navigateToHash("#/dashboard")}
      />
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <Header
        currentRoute={route}
        activeSubject={activeSubjectId}
        onNavigate={navigateToHash}
      />

      <main className="flex-1 pb-12">
        {renderContent()}
      </main>

      <SaveSuccessModal show={showSaveToast} />
    </div>
  );
}
