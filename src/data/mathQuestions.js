import { GRADES } from './subjectConfig.js';
import { db, isFirebaseConfigured } from '../firebase.js';
import { collection, query, where, getDocs } from 'firebase/firestore';

// Helper to shuffle options deterministically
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

// Full US Curriculum Math Question Bank by Grade (UKG through Grade 8)
export const MATH_QUESTION_BANK = {
  UKG: [
    // 3 EASY Questions (Observation, Visual Counting, Size/Quantity comparison)
    {
      category: "Mental Math",
      difficulty: "Easy",
      text: "Count the apples: 🍎 🍎 🍎 🍎 🍎\nHow many apples are there?",
      correct: "5",
      wrong: ["4", "6", "3"]
    },
    {
      category: "Practical Math",
      difficulty: "Easy",
      text: "Which set has MORE stars?\nSet A: ⭐ ⭐ ⭐\nSet B: ⭐ ⭐ ⭐ ⭐ ⭐ ⭐",
      correct: "Set B",
      wrong: ["Set A", "They are equal", "Cannot be counted"]
    },
    {
      category: "Logical Reasoning",
      difficulty: "Easy",
      text: "Look at the pattern: 🔴 🔵 🔴 🔵 🔴 __?\nWhat shape comes next?",
      correct: "🔵",
      wrong: ["🔴", "🟢", "💛"]
    },
    // 2 MEDIUM / TOUGH Questions (Visual difference spotting, missing items)
    {
      category: "Word Problem",
      difficulty: "Medium",
      text: "Which animal does NOT belong with the others in the zoo set?\n🐶 🐱 🐰 🚗",
      correct: "🚗",
      wrong: ["🐶", "🐱", "🐰"]
    },
    {
      category: "Conceptual",
      difficulty: "Tough",
      text: "Count the balloons in line:\n🎈 🎈 🎈 [ ? ] 🎈 🎈 🎈 🎈 🎈\nHow many balloons belong in [ ? ] to make 4 in total?",
      correct: "1 balloon (🎈)",
      wrong: ["2 balloons (🎈🎈)", "3 balloons (🎈🎈🎈)", "None"]
    }
  ],

  "Grade 1": [
    // 3 EASY Questions (Skip counting, repeated addition, short word problem)
    {
      category: "Mental Math",
      difficulty: "Easy",
      text: "Sam puts 2 cookies on each of 4 plates:\n🍪🍪 + 🍪🍪 + 🍪🍪 + 🍪🍪\nHow many cookies in total?",
      correct: "8 cookies",
      wrong: ["6 cookies", "10 cookies", "4 cookies"]
    },
    {
      category: "Practical Math",
      difficulty: "Easy",
      text: "Which repeated addition matches 3 groups of 5 pencils?",
      correct: "5 + 5 + 5",
      wrong: ["3 + 3 + 3", "5 + 3", "5 + 5 + 5 + 5"]
    },
    {
      category: "Word Problem",
      difficulty: "Easy",
      text: "Leo has 10 marbles. He gives 3 to Maya and finds 2 more on the floor. How many marbles does Leo have now?",
      correct: "9 marbles",
      wrong: ["7 marbles", "8 marbles", "11 marbles"]
    },
    // 2 MEDIUM / TOUGH Questions (Twists, trap options)
    {
      category: "Logical Reasoning",
      difficulty: "Medium",
      text: "Spot the missing number in the skip-counting pattern: 5, 10, 15, __, 25.",
      correct: "20",
      wrong: ["16", "18", "21"]
    },
    {
      category: "Conceptual",
      difficulty: "Tough",
      text: "There are 4 bicycles parked outside. Each bicycle has 2 wheels. How many wheels are there altogether?",
      correct: "8 wheels",
      wrong: ["6 wheels", "10 wheels", "4 wheels"]
    }
  ],

  "Grade 2": [
    // 3 EASY Questions (Basic multiplication facts, array models, equal sharing)
    {
      category: "Mental Math",
      difficulty: "Easy",
      text: "What is 5 × 4?",
      correct: "20",
      wrong: ["16", "25", "15"]
    },
    {
      category: "Practical Math",
      difficulty: "Easy",
      text: "A tray has 3 rows of cupcakes with 6 cupcakes in each row. How many cupcakes are on the tray?",
      correct: "18 cupcakes",
      wrong: ["9 cupcakes", "15 cupcakes", "24 cupcakes"]
    },
    {
      category: "Word Problem",
      difficulty: "Easy",
      text: "15 stickers are shared equally among 3 friends. How many stickers does each friend get?",
      correct: "5 stickers",
      wrong: ["3 stickers", "6 stickers", "4 stickers"]
    },
    // 2 MEDIUM / TOUGH Questions (Extra info trap, multi-step twist)
    {
      category: "Logical Reasoning",
      difficulty: "Medium",
      text: "Emma has 4 boxes of crayons with 8 crayons in each box. She also has 2 erasers. How many CRAYONS does she have in total?",
      correct: "32 crayons",
      wrong: ["34 crayons", "14 crayons", "30 crayons"]
    },
    {
      category: "Conceptual",
      difficulty: "Tough",
      text: "Jake buys 3 packs of stickers with 5 stickers in each pack. He uses 4 stickers. How many stickers are left?",
      correct: "11 stickers",
      wrong: ["15 stickers", "12 stickers", "19 stickers"]
    }
  ],

  "Grade 3": [
    // 3 EASY Questions (Multiplication/division facts, fraction basics, perimeter)
    {
      category: "Mental Math",
      difficulty: "Easy",
      text: "If 7 × 8 = 56, what is 56 ÷ 7?",
      correct: "8",
      wrong: ["7", "9", "6"]
    },
    {
      category: "Practical Math",
      difficulty: "Easy",
      text: "A pizza is cut into 8 equal slices. Alex eats 3 slices. What fraction of the pizza is LEFT?",
      correct: "5/8",
      wrong: ["3/8", "8/3", "1/2"]
    },
    {
      category: "Word Problem",
      difficulty: "Easy",
      text: "Ben earns $9 an hour. He worked 4 hours on Saturday and 3 hours on Sunday. How much did he earn in total?",
      correct: "$63",
      wrong: ["$36", "$27", "$54"]
    },
    // 2 MEDIUM / TOUGH Questions (Perimeter vs Area trap, pre-algebra equation)
    {
      category: "Logical Reasoning",
      difficulty: "Medium",
      text: "A rectangle has a length of 6 cm and a width of 4 cm. What is its PERIMETER?",
      correct: "20 cm",
      wrong: ["24 cm", "10 cm", "12 cm"]
    },
    {
      category: "Conceptual",
      difficulty: "Tough",
      text: "If ⏹ × 6 = 42, what is ⏹ + 10?",
      correct: "17",
      wrong: ["7", "52", "16"]
    }
  ],

  "Grade 4": [
    // 3 EASY Questions (Multi-digit multiplication, equivalent fractions, angle classification)
    {
      category: "Mental Math",
      difficulty: "Easy",
      text: "What is 25 × 16?",
      correct: "400",
      wrong: ["350", "450", "300"]
    },
    {
      category: "Practical Math",
      difficulty: "Easy",
      text: "Which fraction is EQUIVALENT to 3/4?",
      correct: "9/12",
      wrong: ["6/10", "4/3", "5/8"]
    },
    {
      category: "Word Problem",
      difficulty: "Easy",
      text: "An angle measures 125°. What type of angle is it?",
      correct: "Obtuse angle",
      wrong: ["Acute angle", "Right angle", "Straight angle"]
    },
    // 2 MEDIUM / TOUGH Questions (Decimal conversion, multi-step seating problem)
    {
      category: "Logical Reasoning",
      difficulty: "Medium",
      text: "Which decimal represents 3 tenths and 4 hundredths?",
      correct: "0.34",
      wrong: ["0.43", "3.4", "0.034"]
    },
    {
      category: "Conceptual",
      difficulty: "Tough",
      text: "A school theater has 15 rows with 24 seats in each row. If 280 tickets are sold, how many empty seats remain?",
      correct: "80 empty seats",
      wrong: ["360 empty seats", "60 empty seats", "100 empty seats"]
    }
  ],

  "Grade 5": [
    // 3 EASY Questions (Fraction operations, decimal multiplication, volume)
    {
      category: "Mental Math",
      difficulty: "Easy",
      text: "Calculate: 2/3 + 1/4",
      correct: "11/12",
      wrong: ["3/7", "3/12", "5/6"]
    },
    {
      category: "Practical Math",
      difficulty: "Easy",
      text: "What is 4.5 × 0.6?",
      correct: "2.7",
      wrong: ["27.0", "0.27", "2.4"]
    },
    {
      category: "Word Problem",
      difficulty: "Easy",
      text: "A rectangular box is 8 cm long, 5 cm wide, and 4 cm high. What is its volume in cubic centimeters?",
      correct: "160 cm³",
      wrong: ["34 cm³", "80 cm³", "200 cm³"]
    },
    // 2 MEDIUM / TOUGH Questions (PEMDAS, simple equation)
    {
      category: "Logical Reasoning",
      difficulty: "Medium",
      text: "Evaluate using order of operations (PEMDAS): 18 + 4 × (9 - 3) ÷ 2",
      correct: "30",
      wrong: ["66", "24", "42"]
    },
    {
      category: "Conceptual",
      difficulty: "Tough",
      text: "If 4x - 7 = 25, what is the value of x?",
      correct: "8",
      wrong: ["6", "7", "9"]
    }
  ],

  "Grade 6": [
    // 3 EASY Questions (Algebra expression, Geometry area, Rate word problem)
    {
      category: "Algebra",
      difficulty: "Easy",
      text: "Simplify the algebraic expression: 3(2x + 4) - 5x",
      correct: "x + 12",
      wrong: ["x + 4", "11x + 12", "x + 7"]
    },
    {
      category: "Geometry",
      difficulty: "Easy",
      text: "Find the area of a triangle with a base of 14 cm and a height of 8 cm.",
      correct: "56 cm²",
      wrong: ["112 cm²", "44 cm²", "28 cm²"]
    },
    {
      category: "Word Problem",
      difficulty: "Easy",
      text: "A car travels 180 miles on 6 gallons of gas. At this rate, how many miles can it travel on 10 gallons of gas?",
      correct: "300 miles",
      wrong: ["250 miles", "360 miles", "240 miles"]
    },
    // 2 MEDIUM / TOUGH Questions (Two-step equation, Percent discount)
    {
      category: "Algebra",
      difficulty: "Medium",
      text: "Solve for y: (y / 4) + 9 = 15",
      correct: "y = 24",
      wrong: ["y = 16", "y = 36", "y = 20"]
    },
    {
      category: "Word Problem",
      difficulty: "Tough",
      text: "A store offers a 20% discount on a jacket originally priced at $85. What is the final sale price before tax?",
      correct: "$68",
      wrong: ["$17", "$65", "$70"]
    }
  ],

  "Grade 7": [
    // 3 EASY Questions (Linear equation with negative integers, Circle area, Simple interest)
    {
      category: "Algebra",
      difficulty: "Easy",
      text: "Solve for x: -3(2x - 5) = 21",
      correct: "x = -1",
      wrong: ["x = 1", "x = -6", "x = 6"]
    },
    {
      category: "Geometry",
      difficulty: "Easy",
      text: "A circular garden has a radius of 7 meters. Using π ≈ 22/7, what is its area?",
      correct: "154 m²",
      wrong: ["44 m²", "88 m²", "308 m²"]
    },
    {
      category: "Word Problem",
      difficulty: "Easy",
      text: "Liam deposits $1,200 in a savings account earning 5% simple annual interest. How much interest does he earn after 3 years?",
      correct: "$180",
      wrong: ["$60", "$150", "$200"]
    },
    // 2 MEDIUM / TOUGH Questions (Inequality, Map scale proportion)
    {
      category: "Algebra",
      difficulty: "Medium",
      text: "Solve the inequality: 5x - 8 > 22",
      correct: "x > 6",
      wrong: ["x < 6", "x > 2.8", "x > 30"]
    },
    {
      category: "Word Problem",
      difficulty: "Tough",
      text: "On a map, 2 centimeters represents 50 kilometers. If two cities are 7 centimeters apart on the map, what is the actual distance between them?",
      correct: "175 km",
      wrong: ["150 km", "350 km", "200 km"]
    }
  ],

  "Grade 8": [
    // 3 EASY Questions (Slope of line, Pythagorean theorem, Rate system)
    {
      category: "Algebra",
      difficulty: "Easy",
      text: "What is the slope (m) of the line passing through the points (2, 5) and (6, 17)?",
      correct: "3",
      wrong: ["4", "12", "2.5"]
    },
    {
      category: "Geometry",
      difficulty: "Easy",
      text: "A right triangle has legs of length 9 cm and 12 cm. What is the length of the hypotenuse?",
      correct: "15 cm",
      wrong: ["21 cm", "18 cm", "14 cm"]
    },
    {
      category: "Word Problem",
      difficulty: "Easy",
      text: "Two trains leave stations 300 miles apart, traveling toward each other. Train A travels at 60 mph and Train B at 40 mph. How many hours until they meet?",
      correct: "3 hours",
      wrong: ["2.5 hours", "4 hours", "5 hours"]
    },
    // 2 MEDIUM / TOUGH Questions (Scientific notation calculation, Cylinder volume)
    {
      category: "Algebra",
      difficulty: "Medium",
      text: "Simplify into scientific notation: (3 × 10⁴) × (4 × 10³)",
      correct: "1.2 × 10⁸",
      wrong: ["12 × 10⁷", "1.2 × 10⁷", "7 × 10⁷"]
    },
    {
      category: "Geometry",
      difficulty: "Tough",
      text: "A cylinder has a base radius of 3 cm and a height of 10 cm. Using π ≈ 3.14, what is its volume?",
      correct: "282.6 cm³",
      wrong: ["94.2 cm³", "188.4 cm³", "565.2 cm³"]
    }
  ]
};

export function buildMathPaper(gradeIndex, difficulty) {
  const gradeKey = GRADES[gradeIndex] || GRADES[0];
  const bank = MATH_QUESTION_BANK[gradeKey] || MATH_QUESTION_BANK["UKG"];

  // Return exactly 5 questions per paper following the 3 Easy + 2 Medium/Tough composition rule
  return bank.map((q, idx) => {
    const allOptions = [q.correct, ...q.wrong];
    const shuffled = shuffleOptions(allOptions, q.correct);
    return {
      id: idx,
      category: q.category,
      difficulty: q.difficulty,
      text: q.text,
      options: shuffled.options,
      answerIndex: shuffled.answerIndex
    };
  });
}

// In-memory cache for fetched grade questions
const mathCache = new Map();

export function clearMathCache() {
  mathCache.clear();
}

function formatMathPaper(firestoreQuestions) {
  const easyList = firestoreQuestions.filter((q) => q.difficulty === 'Easy');
  const toughList = firestoreQuestions.filter((q) => q.difficulty === 'Medium' || q.difficulty === 'Tough');

  const selected = [
    ...easyList.slice(0, 3),
    ...toughList.slice(0, 2)
  ];

  if (selected.length < 5) {
    const remaining = firestoreQuestions.filter((q) => !selected.includes(q));
    selected.push(...remaining.slice(0, 5 - selected.length));
  }

  if (selected.length >= 5) {
    return selected.map((q, idx) => {
      let opts = [];
      let correctVal = q.correct;
      if (Array.isArray(q.options) && q.options.length > 0) {
        opts = q.options;
        if (typeof q.answerIndex === 'number' && opts[q.answerIndex]) {
          correctVal = opts[q.answerIndex];
        }
      } else {
        opts = [q.correct, ...(q.wrong || [])];
      }
      const shuffled = shuffleOptions(opts, correctVal || opts[0]);
      return {
        id: idx,
        category: q.category || 'Mental Math',
        difficulty: q.difficulty || 'Easy',
        text: q.text,
        options: shuffled.options,
        answerIndex: shuffled.answerIndex
      };
    });
  }
  return null;
}

export async function fetchMathPaper(gradeIndex, difficulty) {
  const gradeKey = GRADES[gradeIndex] || GRADES[0];

  // 1. Check in-memory session cache first for 0ms instant loading
  if (mathCache.has(gradeKey)) {
    const cachedQuestions = mathCache.get(gradeKey);
    const cachedPaper = formatMathPaper(cachedQuestions);
    if (cachedPaper) {
      return cachedPaper;
    }
  }

  if (db && isFirebaseConfigured) {
    try {
      // 3-second timeout promise for fast fallback
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error("Firestore fetch timed out (3s limit reached)")), 3000)
      );

      const fetchPromise = (async () => {
        const qRef = collection(db, 'questions_math');
        const qQuery = query(qRef, where('grade', '==', gradeKey));
        return await getDocs(qQuery);
      })();

      const snap = await Promise.race([fetchPromise, timeoutPromise]);

      if (snap && !snap.empty) {
        const firestoreQuestions = snap.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data()
        }));

        // Store raw collection in session cache
        mathCache.set(gradeKey, firestoreQuestions);
        const paper = formatMathPaper(firestoreQuestions);
        if (paper) return paper;
      }
      console.warn(`Firestore fetch failed/empty for Grade ${gradeKey} Math — falling back to local question bank`);
    } catch (err) {
      console.warn(`Firestore fetch failed/empty for Grade ${gradeKey} Math — falling back to local question bank:`, err.message || err);
    }
  }

  return buildMathPaper(gradeIndex, difficulty);
}
