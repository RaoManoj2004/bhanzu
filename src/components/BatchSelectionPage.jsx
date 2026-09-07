import React, { useState } from 'react';
import { CheckCircle2, Sparkles, LayoutDashboard, ArrowRight, ShieldCheck, Crown, BookOpen } from 'lucide-react';
import MascotZippy from './MascotZippy';
import batchComparisonImg from '../assets/batch-comparison.jpg';

export default function BatchSelectionPage({ onContinue, onOpenDashboard }) {
  const [selectedBatch, setSelectedBatch] = useState(null);

  const handleContinue = () => {
    if (!selectedBatch) return;
    onContinue(selectedBatch);
  };

  return (
    <div className="min-h-screen flex flex-col items-center px-4 py-6 sm:py-10 max-w-5xl mx-auto animate-fade-in">
      {/* Top Header & Dashboard Bar */}
      <div className="w-full flex flex-col sm:flex-row items-center justify-between gap-4 mb-6 px-2">
        <div className="flex items-center gap-3">
          <MascotZippy size={52} mood="happy" />
          <div>
            <div className="text-xs font-black tracking-wider text-slate-400 uppercase">
              Bhanzu Learning Programs
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
              Choose the Learning Experience
            </h1>
          </div>
        </div>

        {onOpenDashboard && (
          <button
            onClick={onOpenDashboard}
            type="button"
            className="inline-flex items-center gap-2 text-xs font-extrabold text-slate-700 bg-white hover:bg-slate-50 px-4 py-2 rounded-full shadow-sm border border-slate-200/80 transition-all hover:shadow"
          >
            <LayoutDashboard className="w-4 h-4 text-slate-500" />
            <span>View Past Reports</span>
          </button>
        )}
      </div>

      {/* Main Feature Comparison Hero Image Container */}
      <div className="w-full bg-white rounded-[28px] p-3 sm:p-5 border border-slate-200/80 shadow-xl mb-8 overflow-hidden">
        <div className="relative w-full rounded-2xl overflow-hidden bg-slate-50 flex items-center justify-center">
          <img
            src={batchComparisonImg}
            alt="Bhanzu Regular vs Premium Batch Feature Comparison"
            className="w-full h-auto object-contain max-h-[650px] md:max-h-[750px] rounded-2xl"
          />
        </div>
      </div>

      {/* Interactive Selection Section */}
      <div className="w-full max-w-3xl bg-white/90 backdrop-blur-sm rounded-[28px] p-6 sm:p-8 border border-slate-200/80 shadow-xl">
        <div className="text-center mb-6">
          <h2 className="text-xl sm:text-2xl font-black text-slate-800">
            Select a Batch Preference to Proceed
          </h2>
          <p className="text-xs sm:text-sm font-extrabold text-slate-500 mt-1">
            Choose the learning path that matches your child's goals before taking the assessment.
          </p>
        </div>

        {/* Two Batch Selection Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          {/* REGULAR BATCH CARD */}
          <div
            onClick={() => setSelectedBatch('regular')}
            className={`relative cursor-pointer rounded-2xl p-5 border-2 transition-all duration-200 flex flex-col justify-between ${
              selectedBatch === 'regular'
                ? 'border-[#EF5A28] bg-orange-50/40 shadow-lg scale-[1.01] ring-2 ring-[#EF5A28]/20'
                : 'border-slate-200 bg-slate-50/60 hover:bg-slate-50 hover:border-slate-300'
            }`}
          >
            {selectedBatch === 'regular' && (
              <div className="absolute top-4 right-4 text-[#EF5A28]">
                <CheckCircle2 className="w-6 h-6 fill-[#EF5A28] text-white" />
              </div>
            )}

            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-slate-200 text-slate-700">
                  Standard Flow
                </span>
              </div>

              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-xl bg-slate-800 text-white flex items-center justify-center font-black text-lg shadow-sm">
                  📘
                </div>
                <div>
                  <h3 className="font-black text-lg text-slate-800">Regular Batch</h3>
                  <p className="text-xs font-extrabold text-slate-500">
                    Structured Learning for Steady Progress
                  </p>
                </div>
              </div>

              <ul className="mt-4 space-y-2 text-xs font-extrabold text-slate-600">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                  <span>Live Maths Classes & Structured Curriculum</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                  <span>Mental Maths & Speed Building</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                  <span>Standard Make-up Class Policy</span>
                </li>
              </ul>
            </div>

            <div className="mt-5 pt-3 border-t border-slate-200/60 flex items-center justify-between text-xs font-black text-slate-700">
              <span>Best for structured learners</span>
              <span className={`text-xs ${selectedBatch === 'regular' ? 'text-[#EF5A28]' : 'text-slate-400'}`}>
                {selectedBatch === 'regular' ? 'Selected' : 'Click to select'}
              </span>
            </div>
          </div>

          {/* PREMIUM BATCH CARD */}
          <div
            onClick={() => setSelectedBatch('premium')}
            className={`relative cursor-pointer rounded-2xl p-5 border-2 transition-all duration-200 flex flex-col justify-between ${
              selectedBatch === 'premium'
                ? 'border-amber-500 bg-amber-50/60 shadow-xl scale-[1.01] ring-2 ring-amber-400/30'
                : 'border-amber-300 bg-amber-50/30 hover:bg-amber-50/50 hover:border-amber-400'
            }`}
          >
            {/* Visually Highlighted Premium Badge */}
            <div className="absolute -top-3 right-4 bg-gradient-to-r from-amber-500 to-orange-500 text-white text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full shadow-md flex items-center gap-1">
              <Crown className="w-3 h-3 fill-white" />
              <span>Recommended Choice</span>
            </div>

            {selectedBatch === 'premium' && (
              <div className="absolute top-4 right-4 text-amber-600">
                <CheckCircle2 className="w-6 h-6 fill-amber-500 text-white" />
              </div>
            )}

            <div>
              <div className="flex items-center gap-2 mb-2 mt-1">
                <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-amber-200 text-amber-900 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-amber-700" /> Premium Features
                </span>
              </div>

              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-orange-400 text-white flex items-center justify-center font-black text-lg shadow-md">
                  👑
                </div>
                <div>
                  <h3 className="font-black text-lg text-slate-800 flex items-center gap-1.5">
                    Premium Batch
                  </h3>
                  <p className="text-xs font-extrabold text-amber-700">
                    More Support. More Practice. More Success.
                  </p>
                </div>
              </div>

              <ul className="mt-4 space-y-2 text-xs font-extrabold text-slate-700">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                  <span>Everything in Regular Batch</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                  <span>Extra Make-up Class & Assigned Counsellor</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                  <span>AI Chatbot & Brain Gym Practice Questions</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                  <span>Higher level of personalized support</span>
                </li>
              </ul>
            </div>

            <div className="mt-5 pt-3 border-t border-amber-200/80 flex items-center justify-between text-xs font-black text-amber-900">
              <span>Best for accelerated learning</span>
              <span className={`text-xs ${selectedBatch === 'premium' ? 'text-amber-600' : 'text-amber-700/80'}`}>
                {selectedBatch === 'premium' ? 'Selected' : 'Click to select'}
              </span>
            </div>
          </div>
        </div>

        {/* CTA Continue Button */}
        <button
          type="button"
          onClick={handleContinue}
          disabled={!selectedBatch}
          className={`w-full py-4 rounded-2xl font-black text-base shadow-lg transition-all transform flex items-center justify-center gap-2 ${
            selectedBatch
              ? 'bg-[#EF5A28] hover:bg-[#d94e20] text-white active:scale-98 shadow-orange-500/20 cursor-pointer'
              : 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'
          }`}
        >
          <span>
            {selectedBatch
              ? `Continue with ${selectedBatch === 'premium' ? 'Premium' : 'Regular'} Batch`
              : 'Select a Batch to Continue'}
          </span>
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
