import { db, isFirebaseConfigured } from '../firebase';
import { doc, writeBatch } from 'firebase/firestore';
import { MATH_QUESTION_BANK } from '../data/mathQuestions';
import { ENGLISH_QUESTION_BANK } from '../data/englishQuestions';

// Helper to remove any undefined fields before writing to Firestore
function sanitizeDocData(data) {
  const clean = {};
  for (const [key, value] of Object.entries(data)) {
    if (value !== undefined) {
      clean[key] = value;
    }
  }
  return clean;
}

export async function migrateQuestionsToFirestore(onProgress) {
  if (!db || !isFirebaseConfigured) {
    return {
      ok: false,
      error: "Firebase is not configured yet. Please update VITE_FIREBASE_* keys in your .env file."
    };
  }

  try {
    // 1. Prepare item list
    const mathEntries = [];
    for (const [gradeKey, questions] of Object.entries(MATH_QUESTION_BANK)) {
      questions.forEach((q, i) => {
        const docId = `math_${gradeKey.toLowerCase().replace(/[^a-z0-9]/g, '_')}_${i + 1}`;
        const options = q.options || [q.correct, ...(q.wrong || [])];
        const correctVal = q.correct || (options[q.answerIndex] || options[0]);
        const wrongVals = q.wrong || options.filter((_, idx) => idx !== (q.answerIndex || 0));

        mathEntries.push({
          collectionName: 'questions_math',
          docId,
          data: sanitizeDocData({
            id: docId,
            grade: gradeKey,
            category: q.category || "General",
            difficulty: q.difficulty || "Easy",
            text: q.text || "",
            correct: correctVal,
            wrong: wrongVals,
            options: options,
            answerIndex: typeof q.answerIndex === "number" ? q.answerIndex : 0,
            updatedAt: new Date().toISOString()
          })
        });
      });
    }

    const englishEntries = [];
    for (const [gradeKey, questions] of Object.entries(ENGLISH_QUESTION_BANK)) {
      questions.forEach((q, i) => {
        const docId = `eng_${gradeKey.toLowerCase().replace(/[^a-z0-9]/g, '_')}_${i + 1}`;
        englishEntries.push({
          collectionName: 'questions_english',
          docId,
          data: sanitizeDocData({
            id: docId,
            grade: gradeKey,
            category: q.category || "General",
            difficulty: q.difficulty || "Easy",
            text: q.text || "",
            options: q.options || [],
            answerIndex: typeof q.answerIndex === "number" ? q.answerIndex : 0,
            passageText: q.passageText || "",
            updatedAt: new Date().toISOString()
          })
        });
      });
    }

    const allEntries = [...mathEntries, ...englishEntries];
    const totalCount = allEntries.length;
    let processedCount = 0;

    // Process in batches of 40 (Firestore limit is 500 per batch)
    const BATCH_SIZE = 40;
    for (let i = 0; i < allEntries.length; i += BATCH_SIZE) {
      const chunk = allEntries.slice(i, i + BATCH_SIZE);
      const batch = writeBatch(db);

      chunk.forEach((item) => {
        const docRef = doc(db, item.collectionName, item.docId);
        batch.set(docRef, item.data, { merge: true });
      });

      await batch.commit();
      processedCount += chunk.length;

      if (typeof onProgress === 'function') {
        onProgress(processedCount, totalCount);
      }
    }

    return {
      ok: true,
      mathCount: mathEntries.length,
      englishCount: englishEntries.length,
      totalCount: processedCount
    };
  } catch (err) {
    console.error("Error migrating questions to Firestore:", err);
    return {
      ok: false,
      error: err.message || "Failed to migrate questions to Firestore."
    };
  }
}
