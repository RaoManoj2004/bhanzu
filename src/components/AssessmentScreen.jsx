import React, { useState, useEffect, useRef } from 'react';
import { Timer, CheckCircle, ChevronLeft, ChevronRight, AlertCircle, ArrowLeft } from 'lucide-react';
import MascotZippy from './MascotZippy';
import { getSubjectConfig } from '../data/subjectConfig';

const TOTAL_TIME_SECONDS = 300; // 5 minutes

export default function AssessmentScreen({ session, onSubmit, onPersist, onExit }) {
  const { questions, startedAt, subject = "math" } = session;
  const subjectConfig = getSubjectConfig(subject);

  const [currentIndex, setCurrentIndex] = useState(session.current ?? 0);
  const [answers, setAnswers] = useState(session.answers ?? {});
  const [timeLeft, setTimeLeft] = useState(() => {
    const elapsed = Math.floor((Date.now() - startedAt) / 1000);
    return Math.max(0, TOTAL_TIME_SECONDS - elapsed);
  });
  const [isOptionJustSelected, setIsOptionJustSelected] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showExitModal, setShowExitModal] = useState(false);
  const hasSubmittedRef = useRef(false);

  const currentQuestion = questions[currentIndex];
  const answeredCount = Object.keys(answers).length;
  const remainingCount = questions.length - answeredCount;

  const handleBackClick = () => {
    if (answeredCount > 0) {
      setShowExitModal(true);
    } else {
      onExit();
    }
  };

  // Sync state to parent
  useEffect(() => {
    onPersist({ current: currentIndex, answers });
  }, [currentIndex, answers, onPersist]);

  // Keyboard navigation arrow shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (showConfirmModal) return;
      if (e.key === "ArrowRight") {
        setCurrentIndex((prev) => Math.min(questions.length - 1, prev + 1));
      } else if (e.key === "ArrowLeft") {
        setCurrentIndex((prev) => Math.max(0, prev - 1));
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [questions.length, showConfirmModal]);

  const handleSelectOption = (questionId, optionIdx) => {
    setAnswers((prev) => ({ ...prev, [questionId]: optionIdx }));
    setIsOptionJustSelected(true);
    setTimeout(() => setIsOptionJustSelected(false), 400);
  };

  const handleTriggerSubmit = () => {
    if (hasSubmittedRef.current) return;
    hasSubmittedRef.current = true;
    onSubmit(answers, { autoSubmitted: false });
  };

  const progressPercent = ((currentIndex + 1) / questions.length) * 100;

  if (!currentQuestion) return null;

  return (
    <div className="min-h-screen flex flex-col items-center px-4 py-6 sm:py-8 max-w-2xl mx-auto animate-fade-in">
      <div className="w-full">
        {/* Top Bar: Back Button, Mascot, Progress indicator */}
        <div className="flex items-center justify-between mb-4 gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={handleBackClick}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-black text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 shadow-sm transition-all active:scale-95 flex-shrink-0"
              title="Exit Assessment"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-slate-500" />
              <span>Back</span>
            </button>

            <MascotZippy size={42} mood={isOptionJustSelected ? "celebrate" : "happy"} />
            <div className="text-xs sm:text-sm font-extrabold text-slate-600 truncate">
              Question {currentIndex + 1} of {questions.length}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Answered Pill */}
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full font-bold text-xs bg-amber-50 text-amber-700 border border-amber-200">
              <CheckCircle className="w-3.5 h-3.5" />
              <span>{answeredCount} Answered</span>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-slate-100 h-2.5 rounded-full mb-6 overflow-hidden">
          <div 
            className="h-full transition-all duration-300 rounded-full"
            style={{ width: `${progressPercent}%`, background: subjectConfig.accent }}
          />
        </div>

        {/* Main Question Card */}
        <div className="bg-white rounded-[28px] p-6 sm:p-8 border border-slate-200 shadow-xl mb-6">
          {/* Category Tag */}
          <div className="flex items-center gap-2 mb-4">
            <span 
              className="px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider text-white"
              style={{ background: subjectConfig.accent }}
            >
              {currentQuestion.category}
            </span>
            {currentQuestion.difficulty && (
              <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-100 text-slate-600">
                {currentQuestion.difficulty}
              </span>
            )}
          </div>

          {/* Question Text */}
          <h2 className="text-lg sm:text-xl font-black text-slate-800 leading-snug mb-6 whitespace-pre-line">
            {currentQuestion.text}
          </h2>

          {/* Options Choice Grid */}
          <div className="space-y-3">
            {currentQuestion.options.map((opt, optIdx) => {
              const isSelected = answers[currentQuestion.id] === optIdx;
              return (
                <button
                  key={optIdx}
                  type="button"
                  onClick={() => handleSelectOption(currentQuestion.id, optIdx)}
                  className={`w-full p-4 rounded-2xl border-2 text-left font-extrabold text-sm sm:text-base flex items-center justify-between transition-all active:scale-[0.99] ${
                    isSelected
                      ? 'border-2 shadow-md'
                      : 'bg-slate-50 border-slate-200/80 text-slate-700 hover:bg-slate-100 hover:border-slate-300'
                  }`}
                  style={{
                    borderColor: isSelected ? subjectConfig.accent : undefined,
                    background: isSelected ? subjectConfig.accentLight : undefined,
                    color: isSelected ? subjectConfig.accent : undefined
                  }}
                >
                  <div className="flex items-center gap-3">
                    <div 
                      className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs font-black border transition-colors ${
                        isSelected 
                          ? 'text-white border-transparent' 
                          : 'bg-white text-slate-500 border-slate-300'
                      }`}
                      style={{ background: isSelected ? subjectConfig.accent : undefined }}
                    >
                      {String.fromCharCode(65 + optIdx)}
                    </div>
                    <span>{opt}</span>
                  </div>

                  {isSelected && (
                    <CheckCircle className="w-5 h-5" style={{ color: subjectConfig.accent }} />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Bottom Navigation Buttons */}
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
            disabled={currentIndex === 0}
            className="px-4 py-3 rounded-2xl font-extrabold text-xs text-slate-600 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1.5 transition-all"
          >
            <ChevronLeft className="w-4 h-4" />
            Previous
          </button>

          {currentIndex < questions.length - 1 ? (
            <button
              type="button"
              onClick={() => setCurrentIndex((prev) => Math.min(questions.length - 1, prev + 1))}
              className="px-6 py-3 rounded-2xl font-black text-xs text-white shadow-md flex items-center gap-1.5 transition-all active:scale-95 hover:opacity-95"
              style={{ background: subjectConfig.accent }}
            >
              Next Question
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                if (remainingCount > 0) {
                  setShowConfirmModal(true);
                } else {
                  handleTriggerSubmit();
                }
              }}
              className="px-6 py-3 rounded-2xl font-black text-xs text-white bg-emerald-600 hover:bg-emerald-700 shadow-md flex items-center gap-1.5 transition-all active:scale-95"
            >
              Submit Assessment
            </button>
          )}
        </div>
      </div>

      {/* Confirmation Modal if unanswered questions remain */}
      {showConfirmModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full text-center shadow-2xl animate-fade-in">
            <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-600 mx-auto flex items-center justify-center mb-3">
              <AlertCircle className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-black text-slate-800 mb-1">Unanswered Questions</h3>
            <p className="text-xs font-bold text-slate-500 mb-6">
              You still have {remainingCount} unanswered question{remainingCount > 1 ? 's' : ''}. Are you sure you want to submit?
            </p>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowConfirmModal(false)}
                className="flex-1 py-3 rounded-2xl font-extrabold text-xs text-slate-600 bg-slate-100 hover:bg-slate-200"
              >
                Go Back
              </button>
              <button
                onClick={() => {
                  setShowConfirmModal(false);
                  handleTriggerSubmit();
                }}
                className="flex-1 py-3 rounded-2xl font-black text-xs text-white bg-emerald-600 hover:bg-emerald-700 shadow-md"
              >
                Submit Now
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal for Back/Exit Assessment */}
      {showExitModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full text-center shadow-2xl animate-fade-in">
            <div className="w-12 h-12 rounded-2xl bg-red-100 text-red-600 mx-auto flex items-center justify-center mb-3">
              <AlertCircle className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-black text-slate-800 mb-1">Exit Assessment?</h3>
            <p className="text-xs font-bold text-slate-500 mb-6">
              Are you sure you want to go back? Your current assessment progress will be lost.
            </p>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowExitModal(false)}
                className="flex-1 py-3 rounded-2xl font-extrabold text-xs text-slate-600 bg-slate-100 hover:bg-slate-200"
              >
                Keep Taking Test
              </button>
              <button
                onClick={() => {
                  setShowExitModal(false);
                  onExit();
                }}
                className="flex-1 py-3 rounded-2xl font-black text-xs text-white bg-red-600 hover:bg-red-700 shadow-md"
              >
                Yes, Exit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
