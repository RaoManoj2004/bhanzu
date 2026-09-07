import React, { useState } from 'react';
import { User, Users, GraduationCap, Flame, ArrowRight, LayoutDashboard, CheckCircle2, BookOpen, Calculator, Sparkles, Lock } from 'lucide-react';
import MascotZippy from './MascotZippy';
import { GRADES, GRADE_LABELS, DIFFICULTIES, DIFFICULTY_METADATA, SUBJECTS, DEFAULT_SUBJECT } from '../data/subjectConfig';

export default function LandingPage({ onStart, onOpenDashboard, initialSubject = "math" }) {
  const [selectedSubject, setSelectedSubject] = useState(initialSubject);
  const [studentName, setStudentName] = useState('');
  const [parentName, setParentName] = useState('');
  const [selectedGrade, setSelectedGrade] = useState(null);
  const [selectedDifficulty, setSelectedDifficulty] = useState(null);
  const [errors, setErrors] = useState({});

  const currentSubjectConfig = SUBJECTS[selectedSubject] || SUBJECTS[DEFAULT_SUBJECT];

  const validate = () => {
    const errs = {};
    if (!studentName.trim()) errs.studentName = "Please enter student's name";
    if (!parentName.trim()) errs.parentName = "Please enter parent/guardian's name";
    if (!selectedGrade) errs.grade = "Please select a grade level";
    if (!selectedDifficulty) errs.difficulty = "Please select a difficulty";
    return errs;
  };

  const handleStartTest = (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      const firstErrKey = Object.keys(errs)[0];
      const el = document.getElementById(`field-${firstErrKey}`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    setErrors({});
    onStart({
      subject: selectedSubject,
      studentName: studentName.trim(),
      parentName: parentName.trim(),
      grade: selectedGrade,
      difficulty: selectedDifficulty
    });
  };

  return (
    <div className="min-h-screen flex flex-col items-center px-4 py-6 sm:py-10 max-w-4xl mx-auto animate-fade-in">
      {/* Hero Welcome Banner */}
      <div 
        className="relative w-full rounded-[32px] px-6 py-8 md:px-12 md:py-10 text-center mb-8 overflow-hidden shadow-lg border border-slate-100 transition-all duration-300"
        style={{
          background: selectedSubject === 'math'
            ? 'linear-gradient(135deg, #FFF7ED 0%, #FFEDD5 50%, #FED7AA 100%)'
            : 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 50%, #BFDBFE 100%)'
        }}
      >
        <div className="relative flex justify-center mb-3">
          <MascotZippy size={92} mood="happy" />
        </div>
        
        <h1 className="text-3xl md:text-4xl font-black text-slate-800 tracking-tight leading-tight">
          {currentSubjectConfig.name}{' '}
          <span style={{ color: currentSubjectConfig.accent }}>Caliber Test</span>
        </h1>
        
        <p className="mt-2.5 max-w-md mx-auto text-sm md:text-base font-bold text-slate-600">
          Hi there! I'm Zippy 🌟 Let's discover how amazing your skills really are!
        </p>

        {/* Quick Link to Dashboard & Staff Admin */}
        <div className="mt-4 flex items-center justify-center gap-2.5 flex-wrap">
          <button
            onClick={onOpenDashboard}
            type="button"
            className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-700 bg-white/80 hover:bg-white px-3.5 py-1.5 rounded-full shadow-sm border border-slate-200/80 transition-all"
          >
            <LayoutDashboard className="w-3.5 h-3.5 text-slate-500" />
            View Past Class Reports & Dashboard
          </button>

          <a
            href="#/admin"
            className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500 hover:text-slate-800 bg-white/60 hover:bg-white px-3 py-1 rounded-full border border-slate-200/60 transition-all"
            title="Staff Admin Portal"
          >
            <Lock className="w-3 h-3 text-slate-400" />
            <span>Staff Admin</span>
          </a>
        </div>
      </div>

      {/* Main Registration Form Container */}
      <div className="w-full max-w-xl bg-white rounded-[28px] p-6 sm:p-8 border border-slate-200/80 shadow-xl">
        {/* Step 1: DUAL SUBJECT SELECTION CARDS */}
        <div id="field-subject" className="mb-8">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-black tracking-wider text-slate-400 uppercase">
              1. CHOOSE YOUR ASSESSMENT SUBJECT *
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {/* MATH CARD */}
            <div
              onClick={() => {
                setSelectedSubject('math');
                if (errors.subject) setErrors(prev => ({ ...prev, subject: undefined }));
              }}
              className={`relative cursor-pointer p-4 rounded-2xl border-2 transition-all duration-200 flex flex-col justify-between ${
                selectedSubject === 'math'
                  ? 'border-[#EF5A28] bg-[#FFF7ED] shadow-md scale-[1.02]'
                  : 'border-slate-200 bg-slate-50/60 hover:bg-slate-50 hover:border-slate-300'
              }`}
            >
              {selectedSubject === 'math' && (
                <div className="absolute top-3 right-3 text-[#EF5A28]">
                  <CheckCircle2 className="w-5 h-5 fill-[#EF5A28] text-white" />
                </div>
              )}
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-xl bg-[#EF5A28] text-white flex items-center justify-center text-xl shadow-sm">
                  🧮
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-slate-800">Math Test</h3>
                  <span className="text-[11px] font-bold text-[#EF5A28]">Numbers & Logic</span>
                </div>
              </div>
              <p className="text-xs text-slate-500 font-semibold mt-1">
                Math Scholarship Assessment for UKG – Grade 8.
              </p>
            </div>

            {/* ENGLISH CARD */}
            <div
              onClick={() => {
                setSelectedSubject('english');
                if (errors.subject) setErrors(prev => ({ ...prev, subject: undefined }));
              }}
              className={`relative cursor-pointer p-4 rounded-2xl border-2 transition-all duration-200 flex flex-col justify-between ${
                selectedSubject === 'english'
                  ? 'border-[#2F6BE0] bg-[#EFF6FF] shadow-md scale-[1.02]'
                  : 'border-slate-200 bg-slate-50/60 hover:bg-slate-50 hover:border-slate-300'
              }`}
            >
              {selectedSubject === 'english' && (
                <div className="absolute top-3 right-3 text-[#2F6BE0]">
                  <CheckCircle2 className="w-5 h-5 fill-[#2F6BE0] text-white" />
                </div>
              )}
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-xl bg-[#2F6BE0] text-white flex items-center justify-center text-xl shadow-sm">
                  📚
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-slate-800">English Test</h3>
                  <span className="text-[11px] font-bold text-[#2F6BE0]">Grammar & Reading</span>
                </div>
              </div>
              <p className="text-xs text-slate-500 font-semibold mt-1">
                English Caliber Assessment for UKG – Grade 8.
              </p>
            </div>
          </div>
        </div>

        {/* Step 2: Student & Parent Details Form */}
        <form onSubmit={handleStartTest} className="space-y-6">
          {/* Student Name */}
          <div id="field-studentName">
            <label className="block text-xs font-black tracking-wider text-slate-400 uppercase mb-1.5">
              STUDENT NAME *
            </label>
            <div className="relative">
              <User className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="e.g. Alex Smith"
                value={studentName}
                onChange={(e) => {
                  setStudentName(e.target.value);
                  if (errors.studentName) setErrors(prev => ({ ...prev, studentName: undefined }));
                }}
                className={`w-full pl-10 pr-4 py-3 rounded-2xl bg-slate-50 text-sm font-extrabold text-slate-800 border transition-all outline-none ${
                  errors.studentName
                    ? 'border-red-400 bg-red-50/30 focus:border-red-500'
                    : 'border-slate-200 focus:border-slate-400 focus:bg-white'
                }`}
              />
            </div>
            {errors.studentName && (
              <p className="mt-1 text-xs font-bold text-red-500">{errors.studentName}</p>
            )}
          </div>

          {/* Parent Name */}
          <div id="field-parentName">
            <label className="block text-xs font-black tracking-wider text-slate-400 uppercase mb-1.5">
              PARENT / GUARDIAN NAME *
            </label>
            <div className="relative">
              <Users className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="e.g. Jordan Smith"
                value={parentName}
                onChange={(e) => {
                  setParentName(e.target.value);
                  if (errors.parentName) setErrors(prev => ({ ...prev, parentName: undefined }));
                }}
                className={`w-full pl-10 pr-4 py-3 rounded-2xl bg-slate-50 text-sm font-extrabold text-slate-800 border transition-all outline-none ${
                  errors.parentName
                    ? 'border-red-400 bg-red-50/30 focus:border-red-500'
                    : 'border-slate-200 focus:border-slate-400 focus:bg-white'
                }`}
              />
            </div>
            {errors.parentName && (
              <p className="mt-1 text-xs font-bold text-red-500">{errors.parentName}</p>
            )}
          </div>

          {/* Grade Level Grid */}
          <div id="field-grade">
            <label className="block text-xs font-black tracking-wider text-slate-400 uppercase mb-2">
              SELECT GRADE *
            </label>
            <div className="grid grid-cols-3 gap-2">
              {GRADES.map((g) => {
                const isSelected = selectedGrade === g;
                return (
                  <button
                    key={g}
                    type="button"
                    onClick={() => {
                      setSelectedGrade(g);
                      if (errors.grade) setErrors(prev => ({ ...prev, grade: undefined }));
                    }}
                    className={`py-2.5 px-3 rounded-xl text-xs font-extrabold border transition-all active:scale-95 ${
                      isSelected
                        ? 'text-white shadow-sm'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                    style={{
                      background: isSelected ? currentSubjectConfig.accent : undefined,
                      borderColor: isSelected ? currentSubjectConfig.accent : undefined
                    }}
                  >
                    {GRADE_LABELS[g]}
                  </button>
                );
              })}
            </div>
            {errors.grade && (
              <p className="mt-1 text-xs font-bold text-red-500">{errors.grade}</p>
            )}
          </div>

          {/* Difficulty Level */}
          <div id="field-difficulty">
            <label className="block text-xs font-black tracking-wider text-slate-400 uppercase mb-2">
              SELECT DIFFICULTY *
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              {DIFFICULTIES.map((diff) => {
                const isSelected = selectedDifficulty === diff;
                const meta = DIFFICULTY_METADATA[diff];
                return (
                  <button
                    key={diff}
                    type="button"
                    onClick={() => {
                      setSelectedDifficulty(diff);
                      if (errors.difficulty) setErrors(prev => ({ ...prev, difficulty: undefined }));
                    }}
                    className={`p-3 rounded-2xl border text-left transition-all active:scale-95 ${
                      isSelected
                        ? 'border-2 bg-slate-900 text-white shadow-md'
                        : 'bg-slate-50 border-slate-200 hover:bg-slate-100 text-slate-700'
                    }`}
                  >
                    <div className="text-xs font-black">{diff}</div>
                    <div className={`text-[10px] font-bold mt-0.5 ${isSelected ? 'text-slate-300' : 'text-slate-400'}`}>
                      {meta.tag}
                    </div>
                  </button>
                );
              })}
            </div>
            {errors.difficulty && (
              <p className="mt-1 text-xs font-bold text-red-500">{errors.difficulty}</p>
            )}
          </div>

          {/* Start Test Submit Button */}
          <button
            type="submit"
            className="w-full py-4 rounded-2xl font-black text-white text-base shadow-lg transition-all transform active:scale-95 hover:opacity-95 flex items-center justify-center gap-2 mt-4"
            style={{ background: currentSubjectConfig.accent }}
          >
            <span>Start {currentSubjectConfig.name} Assessment</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </form>
      </div>
    </div>
  );
}
