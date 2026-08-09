import { GRADES, MATH_CATEGORIES } from './subjectConfig';

// Helper to shuffle options deterministically or predictably
function shuffleOptions(options, correctOption) {
  const opts = [...options];
  for (let i = opts.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [opts[i], opts[j]] = [opts[j], opts[i]];
  }
  return {
    options: opts,
    answerIndex: opts.indexOf(correctOption)
  };
}

// Math category question generators by Grade
export function buildMathPaper(gradeIndex, difficulty) {
  const gradeLevel = GRADES[gradeIndex] || GRADES[0];
  const diffMultiplier = difficulty === "Easy" ? 1 : difficulty === "Medium" ? 1.5 : 2;

  const questions = [
    {
      id: 0,
      category: "Mental Math",
      text: `What is ${Math.round((gradeIndex + 2) * 3 * diffMultiplier)} + ${Math.round((gradeIndex + 1) * 4)}?`,
      correct: `${Math.round((gradeIndex + 2) * 3 * diffMultiplier) + Math.round((gradeIndex + 1) * 4)}`,
      wrong: [
        `${Math.round((gradeIndex + 2) * 3 * diffMultiplier) + Math.round((gradeIndex + 1) * 4) + 2}`,
        `${Math.round((gradeIndex + 2) * 3 * diffMultiplier) + Math.round((gradeIndex + 1) * 4) - 3}`,
        `${Math.round((gradeIndex + 2) * 3 * diffMultiplier) + Math.round((gradeIndex + 1) * 4) + 5}`
      ]
    },
    {
      id: 1,
      category: "Practical Math",
      text: `If 1 toy costs $${gradeIndex + 3}, how much do ${Math.round(4 * diffMultiplier)} toys cost in total?`,
      correct: `$${(gradeIndex + 3) * Math.round(4 * diffMultiplier)}`,
      wrong: [
        `$${(gradeIndex + 3) * Math.round(4 * diffMultiplier) + 4}`,
        `$${(gradeIndex + 3) * Math.round(4 * diffMultiplier) - 2}`,
        `$${(gradeIndex + 3) * Math.round(4 * diffMultiplier) + 6}`
      ]
    },
    {
      id: 2,
      category: "Word Problem",
      text: `A basket has ${Math.round(12 * (gradeIndex + 1) * diffMultiplier)} apples. If ${Math.round(4 * (gradeIndex + 1))} are eaten, how many apples remain?`,
      correct: `${Math.round(12 * (gradeIndex + 1) * diffMultiplier) - Math.round(4 * (gradeIndex + 1))} apples`,
      wrong: [
        `${Math.round(12 * (gradeIndex + 1) * diffMultiplier) - Math.round(4 * (gradeIndex + 1)) + 3} apples`,
        `${Math.round(12 * (gradeIndex + 1) * diffMultiplier) - Math.round(4 * (gradeIndex + 1)) - 2} apples`,
        `${Math.round(12 * (gradeIndex + 1) * diffMultiplier) + 4} apples`
      ]
    },
    {
      id: 3,
      category: "Logical Reasoning",
      text: `Identify the next number in the pattern: ${gradeIndex + 2}, ${(gradeIndex + 2) * 2}, ${(gradeIndex + 2) * 3}, __?`,
      correct: `${(gradeIndex + 2) * 4}`,
      wrong: [
        `${(gradeIndex + 2) * 4 + 2}`,
        `${(gradeIndex + 2) * 4 - 3}`,
        `${(gradeIndex + 2) * 5}`
      ]
    },
    {
      id: 4,
      category: "Conceptual",
      text: `Which shape has exactly ${gradeIndex < 3 ? 3 : 4} equal sides and 4 right angles?`,
      correct: gradeIndex < 3 ? "Equilateral Triangle" : "Square",
      wrong: gradeIndex < 3 ? ["Square", "Rectangle", "Circle"] : ["Rectangle", "Rhombus", "Pentagon"]
    }
  ];

  return questions.map((q, idx) => {
    const allOptions = [q.correct, ...q.wrong];
    const shuffled = shuffleOptions(allOptions, q.correct);
    return {
      id: idx,
      category: q.category,
      text: q.text,
      options: shuffled.options,
      answerIndex: shuffled.answerIndex
    };
  });
}
