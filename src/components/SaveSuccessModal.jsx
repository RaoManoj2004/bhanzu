import React from 'react';
import { Sparkles } from 'lucide-react';

export default function SaveSuccessModal({ show }) {
  if (!show) return null;

  return (
    <div className="fixed inset-0 z-50 pointer-events-none flex items-start justify-center pt-8 px-4">
      <div className="bg-slate-900 text-white px-6 py-3.5 rounded-full shadow-2xl flex items-center gap-2.5 animate-fade-in border border-slate-700">
        <Sparkles className="w-5 h-5 text-amber-400 animate-spin" />
        <span className="text-xs font-extrabold tracking-wide">
          Assessment saved successfully to class dashboard!
        </span>
      </div>
    </div>
  );
}
