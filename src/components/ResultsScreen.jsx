import React from 'react';
import { Award, CheckCircle2, XCircle, Sparkles, RefreshCw, LayoutDashboard, Share2 } from 'lucide-react';
import MascotZippy from './MascotZippy';
import { getSubjectConfig, GRADE_LABELS } from '../data/subjectConfig';

export default function ResultsScreen({ report, onRestart, onOpenDashboard }) {
  const {
    studentName,
    parentName,
    grade,
    difficulty,
    score,
    total,
    percentage,
    strengths = [],
    improvements = [],
    recommendation,
    parentInsights = [],
    wrongAnswers = [],
    finalTag,
    subject = "math"
  } = report;

  const subjectConfig = getSubjectConfig(subject);

  return (
    <div className="min-h-screen flex flex-col items-center px-4 py-8 max-w-3xl mx-auto animate-fade-in">
      {/* Top Banner Card */}
      <div 
        className="w-full rounded-[32px] p-6 sm:p-8 text-center mb-6 shadow-xl border border-slate-100 relative overflow-hidden"
        style={{
          background: subject === 'math'
            ? 'linear-gradient(135deg, #FFF7ED 0%, #FFEDD5 50%, #FED7AA 100%)'
            : 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 50%, #BFDBFE 100%)'
        }}
      >
        <div className="flex justify-center mb-3">
          <MascotZippy size={96} mood="celebrate" />
        </div>

        <div className="inline-block px-3.5 py-1 rounded-full text-xs font-black uppercase tracking-wider text-white mb-2 shadow-sm" style={{ background: subjectConfig.accent }}>
          {subjectConfig.name} Assessment Report
        </div>

        <h1 className="text-3xl sm:text-4xl font-black text-slate-800 tracking-tight">
          Super Job, {studentName}! 🎉
        </h1>

        <p className="text-xs sm:text-sm font-bold text-slate-600 mt-1 max-w-md mx-auto">
          {GRADE_LABELS[grade] || grade} Assessment
        </p>

        {/* Big Percentage Badge */}
        <div className="mt-6 flex flex-col items-center">
          <div 
            className="w-28 h-28 rounded-full bg-white shadow-xl flex flex-col items-center justify-center border-4"
            style={{ borderColor: subjectConfig.accent }}
          >
            <span className="text-3xl font-black text-slate-800 leading-none">{percentage}%</span>
            <span className="text-[10px] font-extrabold text-slate-400 mt-1">{score} / {total} Correct</span>
          </div>

          <div className="mt-3 inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full font-black text-xs bg-slate-900 text-white shadow-md">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>{finalTag}</span>
          </div>
        </div>
      </div>

      {/* Main Analysis Details Grid */}
      <div className="w-full bg-white rounded-[28px] p-6 sm:p-8 border border-slate-200 shadow-xl space-y-6">
        {/* Recommendation Box */}
        <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200/80">
          <h3 className="text-xs font-black tracking-wider text-slate-400 uppercase mb-1.5">
            ASSESSMENT SUMMARY & RECOMMENDATION
          </h3>
          <p className="text-sm font-extrabold text-slate-800 leading-relaxed">
            "{recommendation}"
          </p>
        </div>

        {/* Key Strengths & Areas to Improve */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Strengths */}
          <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200/80">
            <h4 className="text-xs font-black tracking-wider text-emerald-700 uppercase mb-2.5 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              Key Strengths
            </h4>
            <ul className="space-y-1.5">
              {strengths.map((str, idx) => (
                <li key={idx} className="text-xs font-extrabold text-emerald-900 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                  {str}
                </li>
              ))}
            </ul>
          </div>

          {/* Areas for Growth */}
          <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/80">
            <h4 className="text-xs font-black tracking-wider text-amber-700 uppercase mb-2.5 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-600" />
              Focus Areas
            </h4>
            <ul className="space-y-1.5">
              {improvements.map((imp, idx) => (
                <li key={idx} className="text-xs font-extrabold text-amber-900 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                  {imp}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Parent Guidance Insights */}
        <div className="pt-2">
          <h4 className="text-xs font-black tracking-wider text-slate-400 uppercase mb-2">
            Parent Guidance Insights
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {parentInsights.map((insight, idx) => (
              <div key={idx} className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700">
                💡 {insight}
              </div>
            ))}
          </div>
        </div>

        {/* Wrong Answer Review Section */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-sm space-y-4">
          <h3 className="text-xs font-black tracking-wider text-slate-400 uppercase flex items-center justify-between">
            <span>WRONG ANSWERS REVIEW</span>
            <span className="text-[11px] font-extrabold text-slate-500">
              {wrongAnswers.length === 0 ? "All Correct! 🎉" : `${wrongAnswers.length} Incorrect`}
            </span>
          </h3>

          {wrongAnswers.length === 0 ? (
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-center text-xs font-extrabold text-emerald-800 flex items-center justify-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Fantastic! You answered every question correctly.</span>
            </div>
          ) : (
            <div className="space-y-3">
              {wrongAnswers.map((item, idx) => (
                <div key={idx} className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
                  <div className="flex items-center justify-between">
                    <span 
                      className="px-2 py-0.5 rounded-md text-[10px] font-black uppercase text-white"
                      style={{ background: subjectConfig.accent }}
                    >
                      {item.category}
                    </span>
                    <span className="text-[11px] font-extrabold text-slate-400">
                      Question {idx + 1}
                    </span>
                  </div>

                  <p className="text-xs font-black text-slate-800 leading-snug whitespace-pre-line">
                    {item.text}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                    <div className="p-2.5 rounded-lg bg-red-50/80 border border-red-200/80 text-xs font-extrabold text-red-700 flex items-center gap-1.5">
                      <XCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
                      <div>
                        <div className="text-[10px] text-red-400 uppercase font-black">Your Answer</div>
                        <div className="text-red-900 font-black">{item.userAnswer}</div>
                      </div>
                    </div>

                    <div className="p-2.5 rounded-lg bg-emerald-50/80 border border-emerald-200/80 text-xs font-extrabold text-emerald-700 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                      <div>
                        <div className="text-[10px] text-emerald-500 uppercase font-black">Correct Answer</div>
                        <div className="text-emerald-900 font-black">{item.correctAnswer}</div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Actions Footer */}
        <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center gap-3">
          <button
            onClick={onRestart}
            className="w-full sm:flex-1 py-3.5 rounded-2xl font-black text-xs text-white shadow-md flex items-center justify-center gap-2 transition-all active:scale-95 hover:opacity-95"
            style={{ background: subjectConfig.accent }}
          >
            <RefreshCw className="w-4 h-4" />
            Take Another Test
          </button>

          <button
            onClick={onOpenDashboard}
            className="w-full sm:flex-1 py-3.5 rounded-2xl font-black text-xs text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 flex items-center justify-center gap-2 transition-all active:scale-95"
          >
            <LayoutDashboard className="w-4 h-4 text-slate-500" />
            Open Class Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}
