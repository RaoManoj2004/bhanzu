import React, { useState, useEffect, useRef, useCallback } from 'react';
import Header from './components/Header';
import BatchSelectionPage from './components/BatchSelectionPage';
import LandingPage from './components/LandingPage';
import AssessmentScreen from './components/AssessmentScreen';
import ResultsScreen from './components/ResultsScreen';
import DashboardScreen from './components/DashboardScreen';
import AdminDashboard from './components/AdminDashboard';
import SaveSuccessModal from './components/SaveSuccessModal';

import { GRADES, getSubjectConfig } from './data/subjectConfig';
import { fetchMathPaper, buildMathPaper } from './data/mathQuestions';
import { fetchEnglishPaper, buildEnglishPaper } from './data/englishQuestions';
import { calculateReport } from './utils/scoring';
import { saveSession, loadSession, clearSession, saveReportToLocal } from './utils/storage';

const MAX_SESSION_SECONDS = 300;

function parseHashRoute() {
  const raw = window.location.hash.replace(/^#\/?/, '').split('?')[0].toLowerCase();
  return raw || 'landing';
}

export default function App() {
  const [route, setRoute] = useState(parseHashRoute);
  const [viewState, setViewState] = useState("batch"); // "batch" | "landing" | "assessment" | "result"
  const [selectedBatch, setSelectedBatch] = useState("regular");
  const [session, setSession] = useState(null);
  const [report, setReport] = useState(null);
  const [showSaveToast, setShowSaveToast] = useState(false);
  const [isLoadingQuestions, setIsLoadingQuestions] = useState(false);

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
      if (existing.batchType) {
        setSelectedBatch(existing.batchType);
      }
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

  const handleBatchContinue = (batchChoice) => {
    setSelectedBatch(batchChoice);
    setViewState("landing");
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartAssessment = async ({ subject = "math", studentName, parentName, grade, difficulty }) => {
    setIsLoadingQuestions(true);
    const gradeIdx = Math.max(0, GRADES.indexOf(grade));

    let questions = [];
    try {
      questions = subject === "english"
        ? await fetchEnglishPaper(gradeIdx, difficulty)
        : await fetchMathPaper(gradeIdx, difficulty);
    } catch (err) {
      console.warn("Error fetching questions asynchronously, falling back to static paper:", err);
    } finally {
      if (!Array.isArray(questions) || questions.length === 0) {
        console.warn(`Questions array was empty after fetch for ${subject} Grade ${grade} — using local static paper`);
        questions = subject === "english"
          ? buildEnglishPaper(gradeIdx, difficulty)
          : buildMathPaper(gradeIdx, difficulty);
      }

      const newSession = {
        subject,
        batchType: selectedBatch || "regular",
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
      setIsLoadingQuestions(false);
      setViewState("assessment");
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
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
      subject: currentSession.subject || "math",
      batchType: currentSession.batchType || selectedBatch || "regular"
    });

    clearSession();
    setReport(calculatedReport);
    setViewState("result");
    saveReportToLocal(calculatedReport);

    setShowSaveToast(true);
    setTimeout(() => setShowSaveToast(false), 2800);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [selectedBatch]);

  const handleRestart = () => {
    clearSession();
    isSubmittingRef.current = false;
    activeSessionRef.current = null;
    setSession(null);
    setReport(null);
    setViewState("batch");
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleExitAssessment = () => {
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
    if (route === "admin" || route === "admin-dashboard") {
      return (
        <AdminDashboard
          onBack={() => navigateToHash("#/")}
        />
      );
    }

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
          onExit={handleExitAssessment}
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

    if (viewState === "landing") {
      const initialSubject = route.includes("english") ? "english" : "math";
      return (
        <LandingPage
          initialSubject={initialSubject}
          onStart={handleStartAssessment}
          onOpenDashboard={() => navigateToHash("#/dashboard")}
        />
      );
    }

    // Default: Batch Selection (New First Screen)
    return (
      <BatchSelectionPage
        onContinue={handleBatchContinue}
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

      {/* Loading overlay when starting assessment */}
      {isLoadingQuestions && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-8 max-w-sm w-full text-center shadow-2xl animate-fade-in space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-[#EF5A28]/10 text-[#EF5A28] mx-auto flex items-center justify-center font-black text-2xl animate-pulse">
              🧮
            </div>
            <h3 className="text-lg font-black text-slate-800">Preparing Assessment</h3>
            <p className="text-xs font-bold text-slate-500">
              Loading diagnostic questions from cloud database...
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
