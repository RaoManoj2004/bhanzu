import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { ArrowLeft, Database, Save, Edit3, CheckCircle2, RefreshCw, LogOut, User as UserIcon } from 'lucide-react';
import { db, auth, isFirebaseConfigured } from '../firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { collection, getDocs, doc, setDoc, updateDoc } from 'firebase/firestore';
import { GRADES, GRADE_LABELS, DIFFICULTIES } from '../data/subjectConfig';
import { migrateQuestionsToFirestore } from '../utils/migration';
import { clearMathCache } from '../data/mathQuestions';
import { clearEnglishCache } from '../data/englishQuestions';
import AdminLogin from './AdminLogin';

export default function AdminDashboard({ onBack }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [authChecking, setAuthChecking] = useState(true);

  // Dashboard filters
  const [selectedSubject, setSelectedSubject] = useState('math'); // 'math' | 'english'
  const [selectedGrade, setSelectedGrade] = useState('All');
  const [selectedDifficulty, setSelectedDifficulty] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Question State
  const [questions, setQuestions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [seedProgress, setSeedProgress] = useState(null);
  const [statusMsg, setStatusMsg] = useState(null);
  const [savedId, setSavedId] = useState(null);

  // Edit / Replace state
  const [editingId, setEditingId] = useState(null);
  const [editFormData, setEditFormData] = useState(null);

  // Listen to Firebase Auth state
  useEffect(() => {
    if (!auth) {
      setAuthChecking(false);
      return;
    }
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setAuthChecking(false);
    });
    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    if (!auth) return;
    try {
      await signOut(auth);
      setCurrentUser(null);
    } catch (err) {
      console.error("Sign out error:", err);
    }
  };

  const fetchQuestions = useCallback(async () => {
    if (!db || !isFirebaseConfigured) return;
    setIsLoading(true);
    try {
      const collectionName = selectedSubject === 'math' ? 'questions_math' : 'questions_english';
      const snap = await getDocs(collection(db, collectionName));
      const list = snap.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data()
      }));
      setQuestions(list);
    } catch (err) {
      console.error("Error fetching questions from Firestore:", err);
      setStatusMsg({ type: 'error', text: 'Could not fetch questions from Firestore.' });
    } finally {
      setIsLoading(false);
    }
  }, [selectedSubject]);

  useEffect(() => {
    if (currentUser) {
      fetchQuestions();
    }
  }, [currentUser, fetchQuestions]);

  const handleSeedDatabase = async () => {
    setIsLoading(true);
    setSeedProgress({ current: 0, total: 90 });
    setStatusMsg({ type: 'info', text: 'Uploading static questions to Firestore (0/90)...' });

    const res = await migrateQuestionsToFirestore((current, total) => {
      setSeedProgress({ current, total });
      setStatusMsg({ type: 'info', text: `Uploading static questions to Firestore (${current}/${total})...` });
    });

    setIsLoading(false);
    setSeedProgress(null);

    if (res.ok) {
      clearMathCache();
      clearEnglishCache();
      setStatusMsg({ type: 'success', text: `Seeding complete — ${res.totalCount || (res.mathCount + res.englishCount)} questions uploaded (${res.mathCount} Math & ${res.englishCount} English)!` });
      fetchQuestions();
    } else {
      console.error("Seeding error:", res.error);
      setStatusMsg({ type: 'error', text: `Seeding failed — see console for details: ${res.error}` });
    }
  };

  const filteredQuestions = useMemo(() => {
    return questions.filter((q) => {
      const qGrade = String(q.grade || '').trim().toLowerCase();
      const selGrade = String(selectedGrade || '').trim().toLowerCase();
      if (selectedGrade !== 'All' && qGrade !== selGrade) return false;

      const qDiff = String(q.difficulty || '').trim().toLowerCase();
      const selDiff = String(selectedDifficulty || '').trim().toLowerCase();
      if (selectedDifficulty !== 'All' && qDiff !== selDiff) return false;

      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const text = (q.text || '').toLowerCase();
        const cat = (q.category || '').toLowerCase();
        return text.includes(query) || cat.includes(query);
      }
      return true;
    });
  }, [questions, selectedGrade, selectedDifficulty, searchQuery]);

  const handleStartEdit = (q) => {
    setEditingId(q.id);
    let options = [];
    let correctIdx = 0;

    if (selectedSubject === 'math') {
      options = Array.isArray(q.options) && q.options.length > 0 ? q.options : [q.correct, ...(q.wrong || [])];
      correctIdx = typeof q.answerIndex === 'number' ? q.answerIndex : (options.indexOf(q.correct) >= 0 ? options.indexOf(q.correct) : 0);
    } else {
      options = q.options || [];
      correctIdx = typeof q.answerIndex === 'number' ? q.answerIndex : 0;
    }

    setEditFormData({
      id: q.id,
      grade: q.grade || 'UKG',
      category: q.category || 'General',
      difficulty: q.difficulty || 'Easy',
      text: q.text || '',
      option0: options[0] || '',
      option1: options[1] || '',
      option2: options[2] || '',
      option3: options[3] || '',
      correctIndex: correctIdx >= 0 ? correctIdx : 0
    });
  };

  const handleSaveEdit = async () => {
    if (!editFormData || !db) return;

    // Validation
    if (!editFormData.text || !editFormData.text.trim()) {
      setStatusMsg({ type: 'error', text: 'Validation Error: Question text cannot be empty.' });
      return;
    }

    const opts = [
      (editFormData.option0 || '').trim(),
      (editFormData.option1 || '').trim(),
      (editFormData.option2 || '').trim(),
      (editFormData.option3 || '').trim()
    ];

    if (opts.some((o) => o === '')) {
      setStatusMsg({ type: 'error', text: 'Validation Error: All 4 answer options (A, B, C, D) must be non-empty strings.' });
      return;
    }

    const correctVal = opts[editFormData.correctIndex] || opts[0];
    const wrongVals = opts.filter((_, idx) => idx !== editFormData.correctIndex);

    try {
      setIsLoading(true);
      const collectionName = selectedSubject === 'math' ? 'questions_math' : 'questions_english';
      const docRef = doc(db, collectionName, editFormData.id);

      const payload = {
        grade: editFormData.grade,
        category: editFormData.category,
        difficulty: editFormData.difficulty,
        text: editFormData.text.trim(),
        options: opts,
        answerIndex: editFormData.correctIndex,
        correct: correctVal,
        wrong: wrongVals,
        updatedAt: new Date().toISOString()
      };

      await setDoc(docRef, payload, { merge: true });

      clearMathCache();
      clearEnglishCache();

      // Update local state
      setQuestions((prev) =>
        prev.map((item) => (item.id === editFormData.id ? { ...item, ...payload } : item))
      );
      setEditingId(null);
      setSavedId(editFormData.id);
      setTimeout(() => setSavedId(null), 3500);
      setEditFormData(null);
      setStatusMsg({ type: 'success', text: 'Saved ✓ Question content replaced in Firestore successfully!' });
    } catch (err) {
      console.error("Error saving replacement:", err);
      setStatusMsg({ type: 'error', text: `Failed to update question content in Firestore: ${err.message || err}` });
    } finally {
      setIsLoading(false);
    }
  };

  if (authChecking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900 text-slate-400 font-bold text-sm">
        Authenticating Admin...
      </div>
    );
  }

  // SHOW LOGIN SCREEN IF NOT AUTHENTICATED
  if (!currentUser) {
    return <AdminLogin onBack={onBack} />;
  }

  // MAIN ADMIN DASHBOARD
  return (
    <div className="min-h-screen px-4 py-6 sm:py-8 max-w-6xl mx-auto animate-fade-in">
      {/* Header Bar */}
      <div className="bg-slate-900 rounded-[28px] p-6 text-white mb-6 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <button
              onClick={onBack}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-300 hover:text-white bg-slate-800 px-3 py-1 rounded-full"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Student App
            </button>
            <span className="text-[10px] font-black uppercase tracking-wider text-amber-400 bg-amber-400/10 px-2.5 py-0.5 rounded-full border border-amber-400/20">
              Live Cloud Editor
            </span>
          </div>

          <h1 className="text-2xl font-black tracking-tight">
            Firestore Question <span className="text-amber-400">Content Replacement Portal</span>
          </h1>

          <div className="flex items-center gap-2 text-xs font-bold text-slate-400 mt-1">
            <UserIcon className="w-3.5 h-3.5 text-slate-500" />
            <span>Logged in as: <strong className="text-white">{currentUser.email || currentUser.displayName || 'Admin'}</strong></span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleSeedDatabase}
            disabled={isLoading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-black bg-amber-500 hover:bg-amber-600 text-slate-900 shadow-md transition-all active:scale-95 disabled:opacity-50"
          >
            <Database className="w-4 h-4" />
            <span>Seed / Reset Bank</span>
          </button>

          <button
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-black bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 shadow-md transition-all active:scale-95"
          >
            <LogOut className="w-4 h-4 text-rose-400" />
            <span>Log Out</span>
          </button>
        </div>
      </div>

      {/* Notification Toast */}
      {statusMsg && (
        <div className={`p-4 rounded-2xl mb-6 text-xs font-black flex items-center justify-between shadow-sm border ${
          statusMsg.type === 'success' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' :
          statusMsg.type === 'error' ? 'bg-red-50 text-red-800 border-red-200' :
          'bg-blue-50 text-blue-800 border-blue-200'
        }`}>
          <span>{statusMsg.text}</span>
          <button onClick={() => setStatusMsg(null)} className="text-slate-400 hover:text-slate-600">✕</button>
        </div>
      )}

      {/* Filter Toolbar */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-md mb-6 space-y-4">
        {/* Subject Filter Tabs */}
        <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
          <button
            onClick={() => setSelectedSubject('math')}
            className={`px-5 py-2.5 rounded-xl text-xs font-black transition-all ${
              selectedSubject === 'math'
                ? 'bg-[#EF5A28] text-white shadow-md'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            🧮 Math Question Bank ({selectedSubject === 'math' ? questions.length : '...'})
          </button>

          <button
            onClick={() => setSelectedSubject('english')}
            className={`px-5 py-2.5 rounded-xl text-xs font-black transition-all ${
              selectedSubject === 'english'
                ? 'bg-[#2F6BE0] text-white shadow-md'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            📚 English Question Bank ({selectedSubject === 'english' ? questions.length : '...'})
          </button>

          <button
            onClick={fetchQuestions}
            className="ml-auto p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition-all"
            title="Refresh Questions"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>

        {/* Grade & Difficulty Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-[10px] font-black uppercase text-slate-400 mb-1">
              Filter by Grade
            </label>
            <select
              value={selectedGrade}
              onChange={(e) => setSelectedGrade(e.target.value)}
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-extrabold text-slate-800 outline-none"
            >
              <option value="All">All Grades</option>
              {GRADES.map((g) => (
                <option key={g} value={g}>{GRADE_LABELS[g]}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-black uppercase text-slate-400 mb-1">
              Filter by Difficulty
            </label>
            <select
              value={selectedDifficulty}
              onChange={(e) => setSelectedDifficulty(e.target.value)}
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-extrabold text-slate-800 outline-none"
            >
              <option value="All">All Difficulties</option>
              {DIFFICULTIES.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-black uppercase text-slate-400 mb-1">
              Search Keyword
            </label>
            <input
              type="text"
              placeholder="Search question content..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-extrabold text-slate-800 outline-none"
            />
          </div>
        </div>
      </div>

      {/* Question Cards List */}
      <div className="space-y-4">
        {isLoading ? (
          <div className="py-16 text-center text-slate-400 font-bold text-sm animate-pulse flex flex-col items-center justify-center gap-2">
            <RefreshCw className="w-6 h-6 animate-spin text-amber-500" />
            <span>
              {seedProgress
                ? `Uploading static questions to Firestore (${seedProgress.current}/${seedProgress.total})...`
                : 'Fetching questions from Firestore...'}
            </span>
          </div>
        ) : questions.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 shadow-sm">
            <h3 className="text-base font-black text-slate-800 mb-1">No Questions Found in Firestore</h3>
            <p className="text-xs font-bold text-slate-400 mb-4">
              Firestore database has not been seeded yet. Click "Seed / Reset Bank" to initialize all 90 questions.
            </p>
            <button
              onClick={handleSeedDatabase}
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-black bg-amber-500 hover:bg-amber-600 text-slate-900 shadow-md"
            >
              <Database className="w-4 h-4" />
              <span>Seed / Reset Bank</span>
            </button>
          </div>
        ) : filteredQuestions.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 text-center border border-slate-200 shadow-sm">
            <h3 className="text-sm font-black text-slate-800 mb-1">No Questions Match Filter</h3>
            <p className="text-xs font-bold text-slate-500">
              No questions found matching Grade: <strong className="text-slate-800">{selectedGrade}</strong> | Difficulty: <strong className="text-slate-800">{selectedDifficulty}</strong>.
            </p>
          </div>
        ) : (
          filteredQuestions.map((q) => {
            const isEditing = editingId === q.id;
            const isSaved = savedId === q.id;
            const optionsList = Array.isArray(q.options) && q.options.length > 0
              ? q.options
              : [q.correct, ...(q.wrong || [])];

            if (isEditing && editFormData) {
              return (
                <div key={q.id} className="bg-amber-50/70 border-2 border-amber-400 rounded-2xl p-5 shadow-lg space-y-4 animate-fade-in">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-amber-800 uppercase tracking-wider">
                      Replacing Question Content (Slot ID: {q.id})
                    </span>
                    <button
                      onClick={() => setEditingId(null)}
                      className="text-xs font-bold text-slate-500 hover:text-slate-700"
                    >
                      Cancel
                    </button>
                  </div>

                  {/* Question Text */}
                  <div>
                    <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">
                      Question Text *
                    </label>
                    <textarea
                      rows={3}
                      value={editFormData.text}
                      onChange={(e) => setEditFormData({ ...editFormData, text: e.target.value })}
                      className="w-full p-3 bg-white border border-amber-300 rounded-xl text-xs font-extrabold text-slate-800 outline-none focus:border-amber-500"
                    />
                  </div>

                  {/* Grade, Category & Difficulty */}
                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">
                        Grade
                      </label>
                      <select
                        value={editFormData.grade}
                        onChange={(e) => setEditFormData({ ...editFormData, grade: e.target.value })}
                        className="w-full p-2 bg-white border border-amber-300 rounded-xl text-xs font-bold text-slate-800"
                      >
                        {GRADES.map((g) => (
                          <option key={g} value={g}>{GRADE_LABELS[g]}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">
                        Category / Topic
                      </label>
                      <input
                        type="text"
                        value={editFormData.category}
                        onChange={(e) => setEditFormData({ ...editFormData, category: e.target.value })}
                        className="w-full p-2 bg-white border border-amber-300 rounded-xl text-xs font-bold text-slate-800"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">
                        Difficulty
                      </label>
                      <select
                        value={editFormData.difficulty}
                        onChange={(e) => setEditFormData({ ...editFormData, difficulty: e.target.value })}
                        className="w-full p-2 bg-white border border-amber-300 rounded-xl text-xs font-bold text-slate-800"
                      >
                        {DIFFICULTIES.map((d) => (
                          <option key={d} value={d}>{d}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Options & Correct Answer Radio */}
                  <div className="space-y-2">
                    <label className="block text-[10px] font-black uppercase text-slate-500">
                      Answer Options * (Select radio button for the correct answer)
                    </label>

                    {[0, 1, 2, 3].map((optIdx) => (
                      <div key={optIdx} className="flex items-center gap-2">
                        <input
                          type="radio"
                          name={`correct-${editFormData.id}`}
                          checked={editFormData.correctIndex === optIdx}
                          onChange={() => setEditFormData({ ...editFormData, correctIndex: optIdx })}
                          className="w-4 h-4 text-emerald-600 cursor-pointer"
                        />
                        <span className="text-xs font-black w-6 text-slate-500">
                          {String.fromCharCode(65 + optIdx)}:
                        </span>
                        <input
                          type="text"
                          value={editFormData[`option${optIdx}`]}
                          onChange={(e) => setEditFormData({ ...editFormData, [`option${optIdx}`]: e.target.value })}
                          className={`flex-1 p-2 bg-white border rounded-xl text-xs font-bold text-slate-800 ${
                            editFormData.correctIndex === optIdx ? 'border-emerald-500 bg-emerald-50/30' : 'border-amber-200'
                          }`}
                        />
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center gap-3 pt-2">
                    <button
                      onClick={handleSaveEdit}
                      disabled={isLoading}
                      className="px-5 py-2.5 rounded-xl text-xs font-black text-white bg-emerald-600 hover:bg-emerald-700 shadow-md flex items-center gap-1.5 disabled:opacity-50 active:scale-95 transition-all"
                    >
                      <Save className="w-4 h-4" />
                      <span>Save Replacement Content</span>
                    </button>
                    <button
                      onClick={() => setEditingId(null)}
                      className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 bg-white border border-slate-200 hover:bg-slate-50"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              );
            }

            return (
              <div
                key={q.id}
                className={`bg-white rounded-2xl p-5 border shadow-sm hover:shadow transition-all space-y-3 ${
                  isSaved ? 'border-emerald-400 bg-emerald-50/20' : 'border-slate-200/90'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-slate-900 text-white">
                      {q.grade}
                    </span>
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-slate-100 text-slate-700">
                      {q.category}
                    </span>
                    <span className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase ${
                      q.difficulty === 'Easy' ? 'bg-emerald-100 text-emerald-800' :
                      q.difficulty === 'Medium' ? 'bg-amber-100 text-amber-800' :
                      'bg-rose-100 text-rose-800'
                    }`}>
                      {q.difficulty}
                    </span>

                    {isSaved && (
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-black bg-emerald-600 text-white flex items-center gap-1 animate-fade-in">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Saved ✓</span>
                      </span>
                    )}
                  </div>

                  <button
                    onClick={() => handleStartEdit(q)}
                    className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors flex items-center gap-1.5 text-xs font-bold"
                    title="Replace Content"
                  >
                    <Edit3 className="w-3.5 h-3.5 text-slate-500" />
                    <span>Replace Content</span>
                  </button>
                </div>

                <p className="text-xs sm:text-sm font-black text-slate-800 leading-snug whitespace-pre-line">
                  {q.text}
                </p>

                {/* Options List */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                  {optionsList.map((opt, optIdx) => {
                    const isCorrect = typeof q.answerIndex === 'number'
                      ? optIdx === q.answerIndex
                      : opt === q.correct;

                    return (
                      <div
                        key={optIdx}
                        className={`p-2.5 rounded-xl border text-xs font-extrabold flex items-center justify-between ${
                          isCorrect
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                            : 'bg-slate-50 border-slate-200 text-slate-700'
                        }`}
                      >
                        <span className="truncate">{String.fromCharCode(65 + optIdx)}: {opt}</span>
                        {isCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
