import React from 'react';
import { Sparkles, LayoutDashboard, Award, Lock } from 'lucide-react';
import { getSubjectConfig } from '../data/subjectConfig';

export default function Header({ currentRoute, activeSubject = "math", onNavigate }) {
  const subjectConfig = getSubjectConfig(activeSubject);

  return (
    <header className="w-full bg-white border-b border-slate-100 sticky top-0 z-40 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 py-3.5 flex items-center justify-between">
        {/* Brand logo & Title */}
        <div 
          onClick={() => onNavigate('#/')}
          className="flex items-center gap-3 cursor-pointer group select-none"
        >
          <div 
            className="w-10 h-10 rounded-2xl flex items-center justify-center text-white font-black text-xl shadow-md transform transition-transform group-hover:scale-105"
            style={{ background: `linear-gradient(135deg, ${subjectConfig.accent}, #F59E0B)` }}
          >
            🌟
          </div>
          <div>
            <div className="flex items-center gap-1.5 font-black text-lg text-slate-800 tracking-tight leading-none">
              Caliber <span style={{ color: subjectConfig.accent }}>Test</span>
            </div>
            <div className="text-[11px] font-bold text-slate-400 tracking-wide uppercase mt-0.5">
              UKG – Grade 8 Scholarship Platform
            </div>
          </div>
        </div>

        {/* Right Nav actions */}
        <div className="flex items-center gap-2.5">
          {currentRoute === 'dashboard' ? (
            <button
              onClick={() => onNavigate('#/')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-white shadow-sm transition-all hover:opacity-95 active:scale-95"
              style={{ background: subjectConfig.accent }}
            >
              <Sparkles className="w-4 h-4" />
              Take Assessment
            </button>
          ) : (
            <button
              onClick={() => onNavigate('#/dashboard')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-all active:scale-95 border border-slate-200"
            >
              <LayoutDashboard className="w-4 h-4 text-slate-500" />
              <span>Class Dashboard</span>
            </button>
          )}

          {/* Subtle Admin Link */}
          {currentRoute !== 'admin' && (
            <button
              onClick={() => onNavigate('#/admin')}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold text-slate-400 hover:text-slate-700 transition-colors"
              title="Staff Admin Portal"
            >
              <Lock className="w-3 h-3 text-slate-400" />
              <span>Admin</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
