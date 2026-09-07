import { getSubjectConfig } from '../data/subjectConfig';

function pickRandomItems(array, count) {
  const shuffled = [...array].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
}

function getFinalTag(score, total) {
  const percentage = total > 0 ? (score / total) * 100 : 0;
  if (percentage >= 80) return "Genius Scholar 🌟";
  if (percentage >= 60) return "Master Thinker 🧠";
  if (percentage >= 40) return "Rising Star ⭐";
  return "Keen Explorer 🔍";
}

export function calculateReport({
  studentName,
  parentName,
  grade,
  difficulty,
  questions,
  answers,
  timeTakenSeconds = null,
  subject = "math",
  batchType = "regular"
}) {
  const subjectConfig = getSubjectConfig(subject);

  const itemResults = questions.map((q) => {
    const userAnswer = answers[q.id];
    const isCorrect = userAnswer === q.answerIndex;
    const isAnswered = userAnswer !== undefined && userAnswer !== null;
    return {
      id: q.id,
      category: q.category,
      correct: isCorrect,
      answered: isAnswered
    };
  });

  const correctCategories = itemResults.filter((r) => r.correct).map((r) => r.category);
  const incorrectCategories = itemResults.filter((r) => !r.correct).map((r) => r.category);

  let strengths = [...new Set(correctCategories.flatMap((cat) => subjectConfig.strengths[cat] || []))];
  if (strengths.length === 0) {
    strengths = [subjectConfig.fallbackStrength];
  }
  if (strengths.length < 2) {
    strengths.push(subjectConfig.secondStrength);
  }
  strengths = [...new Set(strengths)].slice(0, 3);

  let improvements = [...new Set(incorrectCategories.flatMap((cat) => subjectConfig.improvements[cat] || []))];
  if (improvements.length === 0) {
    improvements = [subjectConfig.fallbackImprovement];
  }
  improvements = [...new Set(improvements)].slice(0, 3);

  const totalScore = itemResults.filter((r) => r.correct).length;
  const totalQuestions = questions.length;
  const percentage = totalQuestions ? Math.round((totalScore / totalQuestions) * 100) : 0;

  const strengthText = strengths[0] ? strengths[0].toLowerCase() : "confidence";
  const secondStrengthText = strengths[1] ? ` and ${strengths[1].toLowerCase()}` : "";
  const improvementText = improvements[0] ? improvements[0].toLowerCase() : "daily practice";
  const secondImprovementText = improvements[1] ? ` and ${improvements[1].toLowerCase()}` : "";

  const recommendation = `${studentName} demonstrates ${strengthText}${secondStrengthText}. Focused practice in ${improvementText}${secondImprovementText} ${subjectConfig.closingLine}`;

  const wrongAnswers = questions
    .filter((q) => answers[q.id] !== q.answerIndex)
    .map((q) => {
      const userIdx = answers[q.id];
      return {
        id: q.id,
        category: q.category,
        text: q.text,
        userAnswer: userIdx !== undefined && userIdx !== null ? q.options[userIdx] : "Not Answered",
        correctAnswer: q.options[q.answerIndex]
      };
    });

  return {
    id: `sub_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    subject: subjectConfig.id,
    subjectName: subjectConfig.name,
    studentName,
    parentName,
    grade,
    difficulty,
    batchType,
    score: totalScore,
    total: totalQuestions,
    percentage,
    attempted: itemResults.filter((r) => r.answered).length,
    categoryResults: itemResults.map(({ category, correct }) => ({ category, correct })),
    wrongAnswers,
    strengths,
    improvements,
    recommendation,
    parentInsights: pickRandomItems(subjectConfig.parentInsights, 3),
    teacherObs: pickRandomItems(subjectConfig.teacherObs, 3),
    finalTag: getFinalTag(totalScore, totalQuestions),
    timeTakenSeconds,
    submittedAt: new Date().toISOString()
  };
}
