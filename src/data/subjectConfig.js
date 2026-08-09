export const GRADES = [
  "UKG",
  "Grade 1",
  "Grade 2",
  "Grade 3",
  "Grade 4",
  "Grade 5",
  "Grade 6",
  "Grade 7",
  "Grade 8"
];

export const GRADE_LABELS = {
  UKG: "Kindergarten",
  "Grade 1": "Grade 1",
  "Grade 2": "Grade 2",
  "Grade 3": "Grade 3",
  "Grade 4": "Grade 4",
  "Grade 5": "Grade 5",
  "Grade 6": "Grade 6",
  "Grade 7": "Grade 7",
  "Grade 8": "Grade 8"
};

export const GRADE_COLORS = [
  "#FF6B6B", "#FF9F43", "#FFC93C", "#8BD450", 
  "#16B981", "#20B2C9", "#2F8FE0", "#8B5CF6", "#F0498A"
];

export const GRADE_ICONS = ["🎈", "🖍️", "📏", "✏️", "📘", "🧮", "🔢", "📐", "🚀"];

export const DIFFICULTIES = ["Easy", "Medium", "Tough"];

export const DIFFICULTY_COLORS = {
  Easy: "#16B981",
  Medium: "#FF9F43",
  Tough: "#F0498A"
};

export const DIFFICULTY_METADATA = {
  Easy: { tag: "Just Right", desc: "Fun & simple" },
  Medium: { tag: "Getting Tricky", desc: "Think it through" },
  Tough: { tag: "Super Challenge", desc: "Scholarship level" }
};

export const MATH_CATEGORIES = [
  "Mental Math",
  "Practical Math",
  "Word Problem",
  "Logical Reasoning",
  "Conceptual"
];

export const ENGLISH_CATEGORIES = [
  "Vocabulary",
  "Grammar",
  "Reading Comprehension",
  "Sentence Structure"
];

export const MATH_STRENGTHS = {
  "Mental Math": ["Excellent Mental Calculation", "Good Number Sense"],
  "Practical Math": ["Good Practical Reasoning", "Excellent Mathematical Confidence"],
  "Word Problem": ["Excellent Problem Solving", "Strong Arithmetic Skills"],
  "Logical Reasoning": ["Strong Logical Thinking", "Quick Pattern Recognition"],
  Conceptual: ["Good Analytical Thinking", "Excellent Mathematical Confidence"]
};

export const MATH_IMPROVEMENTS = {
  "Mental Math": ["Mental Calculations", "Division Accuracy"],
  "Practical Math": ["Practical Applications", "Time Management"],
  "Word Problem": ["Word Problems", "Data Interpretation"],
  "Logical Reasoning": ["Logical Reasoning", "Multiplication Speed"],
  Conceptual: ["Fractions", "Geometry Concepts"]
};

export const MATH_PARENT_INSIGHTS = [
  "Shows great potential in applying mathematical logic.",
  "Benefits from real-world math applications at home.",
  "Quick to grasp new numerical patterns.",
  "Builds confidence through short daily practice sessions."
];

export const MATH_TEACHER_OBSERVATIONS = [
  "Demonstrates high engagement during problem solving.",
  "Uses structured approaches to tackle complex steps.",
  "Keen observer when analyzing numerical puzzles.",
  "Consistently double checks calculation results."
];

export const ENGLISH_STRENGTHS = {
  Vocabulary: ["Rich Vocabulary Range", "Strong Word Knowledge"],
  Grammar: ["Excellent Grammatical Accuracy", "Confident Use of Parts of Speech"],
  "Reading Comprehension": ["Excellent Reading Comprehension", "Strong Inference Skills"],
  "Sentence Structure": ["Clear Sentence Construction", "Good Written Expression"]
};

export const ENGLISH_IMPROVEMENTS = {
  Vocabulary: ["Vocabulary Building", "Word Meaning in Context"],
  Grammar: ["Grammar Accuracy", "Parts of Speech"],
  "Reading Comprehension": ["Reading Comprehension", "Drawing Inferences"],
  "Sentence Structure": ["Sentence Construction", "Written Expression"]
};

export const ENGLISH_PARENT_INSIGHTS = [
  "Enjoys reading and exploring new words.",
  "Good understanding of how sentences are built.",
  "Can improve attention to spelling and punctuation details.",
  "Shows strong listening and language awareness."
];

export const ENGLISH_TEACHER_OBSERVATIONS = [
  "Picks up new vocabulary quickly.",
  "Shows strong potential in written expression.",
  "Enjoys word puzzles and language patterns.",
  "Reads carefully and checks contextual details."
];

export const SUBJECTS = {
  math: {
    id: "math",
    name: "Math",
    fullName: "Math Caliber Test",
    curriculum: "UKG – Grade 8 Standard",
    blurb: "Numbers, logic & problem solving",
    accent: "#EF5A28",
    accentLight: "#FFF0EC",
    categories: MATH_CATEGORIES,
    strengths: MATH_STRENGTHS,
    improvements: MATH_IMPROVEMENTS,
    parentInsights: MATH_PARENT_INSIGHTS,
    teacherObs: MATH_TEACHER_OBSERVATIONS,
    fallbackStrength: "Excellent Mathematical Confidence",
    secondStrength: "Good Number Sense",
    fallbackImprovement: "Time Management",
    closingLine: "will help build stronger mathematical confidence."
  },
  english: {
    id: "english",
    name: "English",
    fullName: "English Caliber Test",
    curriculum: "UKG – Grade 8 Standard",
    blurb: "Reading, grammar & vocabulary",
    accent: "#2F6BE0",
    accentLight: "#EFF6FF",
    categories: ENGLISH_CATEGORIES,
    strengths: ENGLISH_STRENGTHS,
    improvements: ENGLISH_IMPROVEMENTS,
    parentInsights: ENGLISH_PARENT_INSIGHTS,
    teacherObs: ENGLISH_TEACHER_OBSERVATIONS,
    fallbackStrength: "Strong Language Confidence",
    secondStrength: "Rich Vocabulary Range",
    fallbackImprovement: "Reading Practice",
    closingLine: "will help build stronger language confidence."
  }
};

export const DEFAULT_SUBJECT = "math";
export const getSubjectConfig = (id) => SUBJECTS[id] || SUBJECTS[DEFAULT_SUBJECT];
