import { GRADES } from './subjectConfig.js';
import { db, isFirebaseConfigured } from '../firebase.js';
import { collection, query, where, getDocs } from 'firebase/firestore';

export const ENGLISH_QUESTION_BANK = {
  UKG: [
    // 3 EASY questions (Sight words, Phonics, Reading Comprehension)
    {
      id: 0,
      category: "Vocabulary",
      difficulty: "Easy",
      text: "Which of these is the sight word 'THE'?",
      options: ["CAT", "THE", "RUN", "DOG"],
      answerIndex: 1
    },
    {
      id: 1,
      category: "Phonics & Sight Words",
      difficulty: "Easy",
      text: "Which word rhymes with 'CAT'?",
      options: ["SUN", "HAT", "DOG", "CUP"],
      answerIndex: 1
    },
    {
      id: 2,
      category: "Reading Comprehension",
      difficulty: "Easy",
      text: "Read: 'The red bird sits on the tall green tree.' What color is the bird?",
      options: ["Green", "Red", "Blue", "Yellow"],
      answerIndex: 1
    },
    // 2 MEDIUM / TOUGH questions (Voice Modulation & Sentence Order)
    {
      id: 3,
      category: "Expression & Tone",
      difficulty: "Medium",
      text: "Look at the sentence: 'Look out!' How should you read this sentence aloud?",
      options: ["With excitement or urgency", "In a quiet whisper", "Like asking a question", "With a sleepy voice"],
      answerIndex: 0
    },
    {
      id: 4,
      category: "Sentence Structure",
      difficulty: "Tough",
      text: "Which group of words makes a complete, correct sentence?",
      options: ["is big dog The", "The dog is big.", "dog big is The", "is The big dog"],
      answerIndex: 1
    }
  ],

  "Grade 1": [
    // 3 EASY questions (Opposites, Nouns/Verbs, Reading story)
    {
      id: 0,
      category: "Vocabulary",
      difficulty: "Easy",
      text: "Which word means the OPPOSITE of 'Quiet'?",
      options: ["Soft", "Loud", "Fast", "Calm"],
      answerIndex: 1
    },
    {
      id: 1,
      category: "Grammar",
      difficulty: "Easy",
      text: "Identify the ACTION word (verb) in this sentence: 'The green frog jumps into the pond.'",
      options: ["green", "frog", "jumps", "pond"],
      answerIndex: 2
    },
    {
      id: 2,
      category: "Reading Comprehension",
      difficulty: "Easy",
      text: "Read: 'Ben has a little puppy named Max. Max likes to chase red balls.' Who is Max?",
      options: ["A cat", "A boy", "A puppy", "A red ball"],
      answerIndex: 2
    },
    // 2 MEDIUM / TOUGH questions (Reading Expression & Past Tense)
    {
      id: 3,
      category: "Expression & Tone",
      difficulty: "Medium",
      text: "Read: 'Can we go to the park now?' Which punctuation mark at the end shows it is asking a question?",
      options: ["Period (.)", "Question mark (?)", "Exclamation mark (!)", "Comma (,)"],
      answerIndex: 1
    },
    {
      id: 4,
      category: "Sentence Structure",
      difficulty: "Tough",
      text: "Fill in the blank with the correct past tense: 'Yesterday, Maya _____ to school.'",
      options: ["walks", "walked", "walking", "will walk"],
      answerIndex: 1
    }
  ],

  "Grade 2": [
    // 3 EASY questions (Synonyms, Irregular Plurals, Paragraph detail)
    {
      id: 0,
      category: "Vocabulary",
      difficulty: "Easy",
      text: "The weather was chilly, so Nina put on her warm coat. What does 'chilly' mean in this context?",
      options: ["Hot and sunny", "Cold and brisk", "Rainy and muddy", "Warm and humid"],
      answerIndex: 1
    },
    {
      id: 1,
      category: "Grammar",
      difficulty: "Easy",
      text: "What is the correct plural form of 'Mouse'?",
      options: ["Mouses", "Mice", "Mices", "Mouse"],
      answerIndex: 1
    },
    {
      id: 2,
      category: "Reading Comprehension",
      difficulty: "Easy",
      text: "Read: 'Leo built a tall sandcastle near the water. A big wave washed it away, but Leo smiled and built another one.' What did Leo do after the wave hit?",
      options: ["Cried and went home", "Built another castle", "Went swimming", "Got angry"],
      answerIndex: 1
    },
    // 2 MEDIUM / TOUGH questions (Punctuation cues & Expression)
    {
      id: 3,
      category: "Expression & Tone",
      difficulty: "Medium",
      text: "Read: 'Watch out for that mud!' Why should a speaker read this with an energetic, alert voice?",
      options: ["Because it has a period", "Because the exclamation mark (!) warns of danger", "Because it is asking a question", "Because it is a quiet whisper"],
      answerIndex: 1
    },
    {
      id: 4,
      category: "Sentence Structure",
      difficulty: "Tough",
      text: "Which sentence is capitalized and punctuated correctly?",
      options: ["where are you going?", "Where are you going.", "Where are you going?", "Where are you going!"],
      answerIndex: 2
    }
  ],

  "Grade 3": [
    // 3 EASY questions (Prefixes, Conjunctions, Main Idea)
    {
      id: 0,
      category: "Vocabulary",
      difficulty: "Easy",
      text: "What does the word 'UNHAPPY' mean based on the prefix 'un-'?",
      options: ["Very happy", "Not happy", "Happy again", "Always happy"],
      answerIndex: 1
    },
    {
      id: 1,
      category: "Grammar",
      difficulty: "Easy",
      text: "Combine these two ideas: 'I wanted ice cream. The shop was closed.' Which word connects them best?",
      options: ["and", "but", "so", "or"],
      answerIndex: 1
    },
    {
      id: 2,
      category: "Reading Comprehension",
      difficulty: "Easy",
      text: "Read: 'Butterflies begin life as tiny eggs on leaves. When they hatch, caterpillars emerge and eat leaves before spinning a chrysalis.' What do caterpillars do right after hatching?",
      options: ["Lay eggs", "Spin a chrysalis", "Eat leaves", "Fly away"],
      answerIndex: 2
    },
    // 2 MEDIUM / TOUGH questions (Tone / Whisper voice & Present Perfect)
    {
      id: 3,
      category: "Expression & Tone",
      difficulty: "Medium",
      text: "Read: 'Shh... the baby is sleeping soundly in the crib.' What tone of voice should be used when reading this aloud?",
      options: ["A loud shouting voice", "A quiet, gentle whisper", "An angry voice", "A fast, rushing voice"],
      answerIndex: 1
    },
    {
      id: 4,
      category: "Sentence Structure",
      difficulty: "Tough",
      text: "Which sentence uses the present perfect tense correctly?",
      options: ["I have lived here for three years.", "I am living here three years ago.", "I lived here for three years tomorrow.", "I will have live here three years."],
      answerIndex: 0
    }
  ],

  "Grade 4": [
    // 3 EASY questions (Idioms, Prepositions, Inferences)
    {
      id: 0,
      category: "Vocabulary",
      difficulty: "Easy",
      text: "What does the idiom 'FEELING UNDER THE WEATHER' mean?",
      options: ["Standing in the rain", "Feeling sick or unwell", "Enjoying nice weather", "Traveling far away"],
      answerIndex: 1
    },
    {
      id: 1,
      category: "Grammar",
      difficulty: "Easy",
      text: "Identify the PREPOSITION in this sentence: 'The swift squirrel ran up the tall oak tree.'",
      options: ["swift", "squirrel", "up", "tall"],
      answerIndex: 2
    },
    {
      id: 2,
      category: "Reading Comprehension",
      difficulty: "Easy",
      text: "Read: 'Honeybees communicate flower nectar locations using a waggle dance. The angle and duration tell other bees the exact direction.' How do bees share nectar locations?",
      options: ["By making loud buzzing sounds", "Through the waggle dance", "By leaving scent trails", "By flying in circles"],
      answerIndex: 1
    },
    // 2 MEDIUM / TOUGH questions (Ellipsis pause cue & Subject-verb agreement)
    {
      id: 3,
      category: "Expression & Tone",
      difficulty: "Medium",
      text: "In a play script: 'Wait... did you hear that noise?' What does the ellipsis (...) signal to the actor reading the line?",
      options: ["To shout loudly", "To pause with hesitation or suspense", "To read as fast as possible", "To stop reading completely"],
      answerIndex: 1
    },
    {
      id: 4,
      category: "Sentence Structure",
      difficulty: "Tough",
      text: "Which sentence shows correct subject-verb agreement?",
      options: ["The list of items are on the desk.", "The list of items is on the desk.", "The list of items were on the desk tomorrow.", "The list of items be on the desk."],
      answerIndex: 1
    }
  ],

  "Grade 5": [
    // 3 EASY questions (Synonyms, Conjunctions/Transitions, Contextual passage)
    {
      id: 0,
      category: "Vocabulary",
      difficulty: "Easy",
      text: "Choose the synonym for 'RELUCTANT':",
      options: ["Eager", "Hesitant", "Bold", "Furious"],
      answerIndex: 1
    },
    {
      id: 1,
      category: "Grammar",
      difficulty: "Easy",
      text: "Which transition word shows a CONTRAST between two statements?",
      options: ["Furthermore", "However", "Therefore", "Likewise"],
      answerIndex: 1
    },
    {
      id: 2,
      category: "Reading Comprehension",
      difficulty: "Easy",
      text: "Read: 'Archaeologists discovered ancient clay tablets with grain harvest records. This proved writing developed for practical record-keeping.' What was writing originally created for?",
      options: ["Poetry", "Practical record-keeping", "Storytelling", "Personal letters"],
      answerIndex: 1
    },
    // 2 MEDIUM / TOUGH questions (Author's Tone & Subject-Verb Agreement)
    {
      id: 3,
      category: "Expression & Tone",
      difficulty: "Medium",
      text: "Read: 'We MUST protect our remaining natural forests before it is too late!' What is the author's tone?",
      options: ["Urgent and passionate", "Casual and relaxed", "Bored and indifferent", "Humorous and playful"],
      answerIndex: 0
    },
    {
      id: 4,
      category: "Sentence Structure",
      difficulty: "Tough",
      text: "Which sentence has correct subject-verb agreement with indefinites?",
      options: ["Neither of the students are ready.", "Neither of the students is ready.", "Neither of the students were ready tomorrow.", "Neither of the students be ready."],
      answerIndex: 1
    }
  ],

  "Grade 6": [
    // 3 EASY questions (Diligent vocab, Pronoun case, Deep-sea Passage)
    {
      id: 0,
      category: "Vocabulary",
      difficulty: "Easy",
      text: "In the sentence 'She showed DILIGENT effort in her research,' what does 'diligent' mean?",
      options: ["Careless", "Hardworking and thorough", "Hasty", "Occasional"],
      answerIndex: 1
    },
    {
      id: 1,
      category: "Grammar",
      difficulty: "Easy",
      text: "Which sentence correctly uses a pronoun in the objective case?",
      options: ["Between you and I, this task is hard.", "Between you and me, this task is hard.", "Him and me went to school.", "Us students finished early."],
      answerIndex: 1
    },
    {
      id: 2,
      category: "Reading Comprehension",
      difficulty: "Easy",
      text: "Read: 'Bioluminescence—light produced by living creatures—is common deep underwater where sunlight cannot penetrate below 200m.' Why do deep-sea creatures need light?",
      options: ["To warm up", "Because sunlight cannot reach ocean depths", "To melt ice", "To scare off all predators"],
      answerIndex: 1
    },
    // 2 MEDIUM / TOUGH questions (Ethos/Pathos/Logos - Pathos Appeal & Figurative Language)
    {
      id: 3,
      category: "Reading Comprehension",
      difficulty: "Medium",
      text: "Passage: 'Think of the helpless shelter puppies shivering in cold cages tonight. Your small donation can save a life.' Which persuasive technique (rhetorical appeal) is used?",
      options: ["Logos (logic & data)", "Pathos (emotional appeal)", "Ethos (speaker credibility)", "Kairos (timing)"],
      answerIndex: 1
    },
    {
      id: 4,
      category: "Sentence Structure",
      difficulty: "Tough",
      text: "Which literary device is used in: 'The wind whispered secret stories through the tall pine trees'?",
      options: ["Simile", "Personification", "Metaphor", "Hyperbole"],
      answerIndex: 1
    }
  ],

  "Grade 7": [
    // 3 EASY questions (Tentative vocab, Active voice, Energy passage)
    {
      id: 0,
      category: "Vocabulary",
      difficulty: "Easy",
      text: "What is the meaning of 'TENTATIVE' in 'They reached a tentative agreement pending final review'?",
      options: ["Final and permanent", "Provisional and subject to change", "Aggressive", "Confusing"],
      answerIndex: 1
    },
    {
      id: 1,
      category: "Grammar",
      difficulty: "Easy",
      text: "Which sentence is written in the ACTIVE voice?",
      options: ["The comprehensive report was written by Dr. Smith.", "Dr. Smith wrote the comprehensive report.", "The report had been submitted by the team.", "A discovery was made by scientists."],
      answerIndex: 1
    },
    {
      id: 2,
      category: "Reading Comprehension",
      difficulty: "Easy",
      text: "Read: 'Renewable energy has shifted from a niche goal to a core economic strategy. Operational costs of solar are lower than fossil fuels long-term.' What is the author's primary thesis?",
      options: ["Fossil fuels remain cheaper", "Initial investment renders solar unviable", "Renewable energy offers long-term economic advantages", "Wind energy is superior to solar"],
      answerIndex: 2
    },
    // 2 MEDIUM / TOUGH questions (Ethos/Pathos/Logos - Ethos Appeal & Dangling Modifier)
    {
      id: 3,
      category: "Reading Comprehension",
      difficulty: "Medium",
      text: "Passage: 'As a board-certified pediatrician with over 20 years of clinical research, I strongly advise 30 minutes of daily activity.' Which persuasive appeal is primary?",
      options: ["Pathos (emotion)", "Ethos (credibility & authority)", "Logos (statistics)", "Irony"],
      answerIndex: 1
    },
    {
      id: 4,
      category: "Sentence Structure",
      difficulty: "Tough",
      text: "Which sentence correctly avoids a dangling modifier?",
      options: ["Walking through the forest, the trees were towering.", "Walking through the forest, I admired the towering trees.", "Having finished the essay, the laptop was closed.", "To excel in exams, study plans are needed by students."],
      answerIndex: 1
    }
  ],

  "Grade 8": [
    // 3 EASY questions (Substantiate vocab, Subjunctive mood, Memoir critique)
    {
      id: 0,
      category: "Vocabulary",
      difficulty: "Easy",
      text: "Choose the word closest in meaning to 'SUBSTANTIATE':",
      options: ["Contradict", "Support with evidence", "Speculate", "Disregard"],
      answerIndex: 1
    },
    {
      id: 1,
      category: "Grammar",
      difficulty: "Easy",
      text: "Which sentence correctly uses the SUBJUNCTIVE mood for a hypothetical condition?",
      options: ["If I was you, I would accept.", "If I were you, I would accept.", "If I am you, I accept.", "If I be you, I accept."],
      answerIndex: 1
    },
    {
      id: 2,
      category: "Reading Comprehension",
      difficulty: "Easy",
      text: "Read: 'The memoir's warmth toward the father is undercut by every anecdote chosen to illustrate it. Readers see a contradiction between stated affection and presented evidence.' What is the critic claiming?",
      options: ["The father was unlikable", "Stated affection is contradicted by presented anecdotes", "The memoir is too short", "The anecdotes are fiction"],
      answerIndex: 1
    },
    // 2 MEDIUM / TOUGH questions (Ethos/Pathos/Logos - Logos Appeal & Situational Irony)
    {
      id: 3,
      category: "Reading Comprehension",
      difficulty: "Medium",
      text: "Passage: 'Data gathered across 500 schools shows a 34% drop in absenteeism following the new meal program.' Which persuasive appeal is primary?",
      options: ["Pathos (emotion)", "Logos (logical data & evidence)", "Ethos (speaker authority)", "Anecdote"],
      answerIndex: 1
    },
    {
      id: 4,
      category: "Sentence Structure",
      difficulty: "Tough",
      text: "Read: 'The weather forecast guaranteed sunny skies, but a sudden torrential downpour ruined the outdoor ceremony.' What type of irony is demonstrated?",
      options: ["Dramatic irony", "Situational irony", "Verbal irony", "Socratic irony"],
      answerIndex: 1
    }
  ]
};

export function buildEnglishPaper(gradeIndex, difficulty) {
  const gradeKey = GRADES[gradeIndex] || GRADES[0];
  const bank = ENGLISH_QUESTION_BANK[gradeKey] || ENGLISH_QUESTION_BANK["UKG"];

  // Return 5 questions per paper following the 3 Easy + 2 Medium/Tough composition rule
  return bank.map((q, idx) => ({
    id: idx,
    category: q.category,
    difficulty: q.difficulty,
    text: q.text,
    options: q.options,
    answerIndex: q.answerIndex
  }));
}

// In-memory cache for fetched grade english questions
const englishCache = new Map();

export function clearEnglishCache() {
  englishCache.clear();
}

function formatEnglishPaper(firestoreQuestions) {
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
    return selected.map((q, idx) => ({
      id: idx,
      category: q.category || 'Vocabulary',
      difficulty: q.difficulty || 'Easy',
      text: q.text,
      options: q.options || [],
      answerIndex: typeof q.answerIndex === 'number' ? q.answerIndex : 0,
      passageText: q.passageText || ''
    }));
  }
  return null;
}

export async function fetchEnglishPaper(gradeIndex, difficulty) {
  const gradeKey = GRADES[gradeIndex] || GRADES[0];

  // 1. Check in-memory session cache first for 0ms instant loading
  if (englishCache.has(gradeKey)) {
    const cachedQuestions = englishCache.get(gradeKey);
    const cachedPaper = formatEnglishPaper(cachedQuestions);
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
        const qRef = collection(db, 'questions_english');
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
        englishCache.set(gradeKey, firestoreQuestions);
        const paper = formatEnglishPaper(firestoreQuestions);
        if (paper) return paper;
      }
      console.warn(`Firestore fetch failed/empty for Grade ${gradeKey} English — falling back to local question bank`);
    } catch (err) {
      console.warn(`Firestore fetch failed/empty for Grade ${gradeKey} English — falling back to local question bank:`, err.message || err);
    }
  }

  return buildEnglishPaper(gradeIndex, difficulty);
}
