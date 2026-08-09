import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { ArrowLeft, Search, Trash2, BookOpen, Calculator, Award, Users, Filter, Sparkles } from 'lucide-react';
import { loadReportsFromLocal, deleteReportFromLocal } from '../utils/storage';
import { GRADES, GRADE_LABELS, GRADE_COLORS, SUBJECTS, getSubjectConfig } from '../data/subjectConfig';

export default function DashboardScreen({ onBack, defaultSubjectFilter = "All" }) {
  const [reports, setReports] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters state
  const [searchQuery, setSearchQuery] = useState('');
  const [gradeFilter, setGradeFilter] = useState('All');
  const [difficultyFilter, setDifficultyFilter] = useState('All');
  const [subjectFilter, setSubjectFilter] = useState(defaultSubjectFilter);

  const fetchReports = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = loadReportsFromLocal();
      setReports(res.items || []);
      setError(res.error);
    } catch {
      setReports([]);
      setError("Could not load reports.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this report permanently?")) return;
    setReports((prev) => prev.filter((r) => r.id !== id));
    await deleteReportFromLocal(id);
  };

  // Filtered list
  const filteredReports = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return reports.filter((r) => {
      // Subject filter
      if (subjectFilter !== 'All' && (r.subject || 'math') !== subjectFilter) {
        return false;
      }
      // Grade filter
      if (gradeFilter !== 'All' && r.grade !== gradeFilter) {
        return false;
      }
      // Difficulty filter
      if (difficultyFilter !== 'All' && r.difficulty !== difficultyFilter) {
        return false;
      }
      // Search text filter
      if (q) {
        const student = (r.studentName || '').toLowerCase();
        const parent = (r.parentName || '').toLowerCase();
        return student.includes(q) || parent.includes(q);
      }
      return true;
    });
  }, [reports, searchQuery, gradeFilter, difficultyFilter, subjectFilter]);

  // Grade grouped reports
  const gradeGrouped = useMemo(() => {
    const map = new Map();
    filteredReports.forEach((r) => {
      const g = r.grade || 'UKG';
      if (!map.has(g)) map.set(g, []);
      map.get(g).push(r);
    });

    return GRADES.map((g, idx) => ({
      grade: g,
      label: GRADE_LABELS[g] || g,
      color: GRADE_COLORS[idx] || '#2563EB',
      rows: map.get(g) || []
    })).filter((item) => item.rows.length > 0);
  }, [filteredReports]);

  // Overall Statistics
  const stats = useMemo(() => {
    const totalCount = filteredReports.length;
    const mathCount = filteredReports.filter((r) => (r.subject || 'math') === 'math').length;
    const englishCount = filteredReports.filter((r) => r.subject === 'english').length;
    const avgScore = totalCount
      ? Math.round(filteredReports.reduce((acc, r) => acc + (r.percentage || 0), 0) / totalCount)
      : 0;

    return { totalCount, mathCount, englishCount, avgScore };
  }, [filteredReports]);

  return (
    <div className="min-h-screen px-4 py-6 sm:py-10 max-w-5xl mx-auto animate-fade-in">
      {/* Top Banner */}
      <div className="bg-slate-900 rounded-[32px] p-6 sm:p-8 text-white mb-8 shadow-xl relative overflow-hidden">
        <div className="flex items-center justify-between gap-4 mb-4">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-300 hover:text-white bg-slate-800/80 hover:bg-slate-800 px-3.5 py-1.5 rounded-full transition-all"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Assessment
          </button>

          <span className="text-[11px] font-black tracking-widest text-amber-400 uppercase bg-amber-400/10 px-3 py-1 rounded-full border border-amber-400/20">
            Analytics & Reports
          </span>
        </div>

        <h1 className="text-3xl font-black tracking-tight mb-2">
          Class <span className="text-amber-400">Dashboard</span>
        </h1>
        <p className="text-xs sm:text-sm font-semibold text-slate-400 max-w-md">
          Comprehensive grade-wise caliber assessment performance for Math & English.
        </p>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-slate-800">
          <div className="bg-slate-800/60 rounded-2xl p-3.5 border border-slate-700/60">
            <div className="text-[10px] font-extrabold text-slate-400 uppercase">Total Reports</div>
            <div className="text-2xl font-black text-white mt-1">{stats.totalCount}</div>
          </div>
          <div className="bg-slate-800/60 rounded-2xl p-3.5 border border-slate-700/60">
            <div className="text-[10px] font-extrabold text-orange-400 uppercase">Math Tests</div>
            <div className="text-2xl font-black text-orange-400 mt-1">{stats.mathCount}</div>
          </div>
          <div className="bg-slate-800/60 rounded-2xl p-3.5 border border-slate-700/60">
            <div className="text-[10px] font-extrabold text-blue-400 uppercase">English Tests</div>
            <div className="text-2xl font-black text-blue-400 mt-1">{stats.englishCount}</div>
          </div>
          <div className="bg-slate-800/60 rounded-2xl p-3.5 border border-slate-700/60">
            <div className="text-[10px] font-extrabold text-emerald-400 uppercase">Avg Score</div>
            <div className="text-2xl font-black text-emerald-400 mt-1">{stats.avgScore}%</div>
          </div>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white rounded-[24px] p-4 sm:p-5 border border-slate-200 shadow-md mb-8 space-y-4">
        {/* Subject Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-slate-100">
          <button
            onClick={() => setSubjectFilter('All')}
            className={`px-4 py-2 rounded-xl text-xs font-black transition-all ${
              subjectFilter === 'All'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            All Subjects ({reports.length})
          </button>
          <button
            onClick={() => setSubjectFilter('math')}
            className={`px-4 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all ${
              subjectFilter === 'math'
                ? 'bg-[#EF5A28] text-white shadow-sm'
                : 'bg-orange-50 text-[#EF5A28] hover:bg-orange-100 border border-orange-200'
            }`}
          >
            <span>🧮 Math Caliber</span>
          </button>
          <button
            onClick={() => setSubjectFilter('english')}
            className={`px-4 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all ${
              subjectFilter === 'english'
                ? 'bg-[#2F6BE0] text-white shadow-sm'
                : 'bg-blue-50 text-[#2F6BE0] hover:bg-blue-100 border border-blue-200'
            }`}
          >
            <span>📚 English Caliber</span>
          </button>
        </div>

        {/* Search Bar & Secondary Dropdown Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search student or parent..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-extrabold text-slate-800 outline-none focus:border-slate-400"
            />
          </div>

          {/* Grade filter */}
          <div>
            <select
              value={gradeFilter}
              onChange={(e) => setGradeFilter(e.target.value)}
              className="w-full py-2.5 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-extrabold text-slate-800 outline-none focus:border-slate-400"
            >
              <option value="All">All Grades</option>
              {GRADES.map((g) => (
                <option key={g} value={g}>{GRADE_LABELS[g]}</option>
              ))}
            </select>
          </div>

          {/* Difficulty filter */}
          <div>
            <select
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value)}
              className="w-full py-2.5 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-extrabold text-slate-800 outline-none focus:border-slate-400"
            >
              <option value="All">All Difficulties</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Tough">Tough</option>
            </select>
          </div>
        </div>
      </div>

      {/* Reports Content List */}
      {isLoading ? (
        <div className="py-16 text-center text-slate-400 text-sm font-bold animate-pulse">
          Loading student reports...
        </div>
      ) : gradeGrouped.length === 0 ? (
        <div className="bg-white rounded-[28px] p-12 text-center border border-slate-200 shadow-sm">
          <div className="w-16 h-16 rounded-full bg-slate-100 text-slate-400 mx-auto flex items-center justify-center mb-3">
            <Users className="w-8 h-8" />
          </div>
          <h3 className="text-base font-black text-slate-800">No Assessment Reports Found</h3>
          <p className="text-xs font-bold text-slate-400 mt-1 max-w-sm mx-auto">
            No completed test submissions match your selected filters. Take a test to generate reports!
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {gradeGrouped.map((group) => (
            <div key={group.grade} className="bg-white rounded-[28px] p-6 border border-slate-200 shadow-md">
              {/* Grade Section Header */}
              <div className="flex items-center gap-3 mb-4 pb-3 border-b border-slate-100">
                <div 
                  className="w-8 h-8 rounded-xl flex items-center justify-center font-black text-white text-xs shadow-sm"
                  style={{ background: group.color }}
                >
                  {group.grade === 'UKG' ? 'K' : group.grade.replace('Grade ', '')}
                </div>
                <h2 className="text-lg font-black text-slate-800">
                  {group.label} <span className="text-xs font-bold text-slate-400">({group.rows.length} reports)</span>
                </h2>
              </div>

              {/* Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {group.rows.map((row) => {
                  const isMath = (row.subject || 'math') === 'math';
                  const subjectConf = getSubjectConfig(row.subject || 'math');

                  return (
                    <div 
                      key={row.id}
                      className="p-4 rounded-2xl border border-slate-200/80 bg-slate-50/50 hover:bg-white hover:border-slate-300 transition-all flex flex-col justify-between"
                    >
                      <div>
                        {/* Top subject badge & delete button */}
                        <div className="flex items-center justify-between mb-2">
                          <span 
                            className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider text-white shadow-xs"
                            style={{ background: subjectConf.accent }}
                          >
                            {subjectConf.name} • {row.difficulty}
                          </span>

                          <button
                            onClick={() => handleDelete(row.id)}
                            className="text-slate-400 hover:text-red-500 p-1 transition-colors"
                            title="Delete Report"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        {/* Student Name */}
                        <h3 className="font-black text-base text-slate-800">
                          {row.studentName}
                        </h3>
                        <p className="text-xs font-bold text-slate-400">
                          Parent: {row.parentName}
                        </p>

                        {/* Score bar */}
                        <div className="mt-3 flex items-center gap-3">
                          <div className="text-lg font-black text-slate-800">
                            {row.percentage}%
                          </div>
                          <div className="flex-1 bg-slate-200 h-2 rounded-full overflow-hidden">
                            <div 
                              className="h-full rounded-full"
                              style={{ width: `${row.percentage}%`, background: subjectConf.accent }}
                            />
                          </div>
                          <div className="text-xs font-extrabold text-slate-500">
                            {row.score}/{row.total}
                          </div>
                        </div>

                        {/* Final Tag */}
                        {row.finalTag && (
                          <div className="mt-2 text-[11px] font-extrabold text-slate-600 flex items-center gap-1">
                            <Sparkles className="w-3 h-3 text-amber-500" />
                            <span>{row.finalTag}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
