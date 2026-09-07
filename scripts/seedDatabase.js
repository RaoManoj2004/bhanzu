import fs from 'fs';
import path from 'path';

// Parse .env manually BEFORE importing any modules that use firebase
const envPath = path.resolve(process.cwd(), '.env');
if (fs.existsSync(envPath)) {
  const envConfig = fs.readFileSync(envPath, 'utf8');
  for (const line of envConfig.split('\n')) {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith('#')) {
      const [key, ...valueParts] = trimmed.split('=');
      if (key && valueParts.length > 0) {
        process.env[key.trim()] = valueParts.join('=').trim();
      }
    }
  }
}

// Dynamic imports after process.env is set
const { db } = await import('../src/firebase.js');
const { MATH_QUESTION_BANK } = await import('../src/data/mathQuestions.js');
const { ENGLISH_QUESTION_BANK } = await import('../src/data/englishQuestions.js');
const { doc, setDoc } = await import('firebase/firestore');

async function seed() {
  console.log("Starting Question Bank Migration to Firestore...");
  let mathUploadedCount = 0;
  let englishUploadedCount = 0;

  // 1. Upload Math Questions
  for (const [gradeKey, questions] of Object.entries(MATH_QUESTION_BANK)) {
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      const docId = `math_${gradeKey.toLowerCase().replace(/[^a-z0-9]/g, '_')}_${i + 1}`;
      const docRef = doc(db, 'questions_math', docId);

      const options = q.options || [q.correct, ...(q.wrong || [])];
      const correctVal = q.correct || (options[q.answerIndex] || options[0]);
      const wrongVals = q.wrong || options.filter((_, idx) => idx !== (q.answerIndex || 0));

      await setDoc(docRef, {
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
      }, { merge: true });

      mathUploadedCount++;
    }
  }

  // 2. Upload English Questions
  for (const [gradeKey, questions] of Object.entries(ENGLISH_QUESTION_BANK)) {
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      const docId = `eng_${gradeKey.toLowerCase().replace(/[^a-z0-9]/g, '_')}_${i + 1}`;
      const docRef = doc(db, 'questions_english', docId);

      await setDoc(docRef, {
        id: docId,
        grade: gradeKey,
        category: q.category || "General",
        difficulty: q.difficulty || "Easy",
        text: q.text || "",
        options: q.options || [],
        answerIndex: typeof q.answerIndex === "number" ? q.answerIndex : 0,
        passageText: q.passageText || "",
        updatedAt: new Date().toISOString()
      }, { merge: true });

      englishUploadedCount++;
    }
  }

  console.log(`Successfully migrated ${mathUploadedCount} Math & ${englishUploadedCount} English questions to Firestore!`);
  process.exit(0);
}

seed().catch((err) => {
  console.error("Migration failed:", err);
  process.exit(1);
});
