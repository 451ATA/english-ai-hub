export type Language = "en" | "kz";
export type UserRole = "teacher" | "student";
export type EnglishLevel = "A1" | "A2" | "B1" | "B2";
export type GradeLevel = 5 | 6 | 7 | 8 | 9 | 10 | 11;
export type DifficultyLevel = "Beginner" | "Intermediate" | "Advanced";

export type ExerciseType =
  | "Multiple Choice"
  | "Fill in the Gap"
  | "True / False"
  | "Matching"
  | "Short Answer"
  | "Mixed";

export interface PersonalizationConfig {
  grade: GradeLevel;
  level: EnglishLevel;
  topic: string;
  exerciseType: ExerciseType;
  difficulty: DifficultyLevel;
  questionCount: number;
}

export interface SavedMaterial {
  id: string;
  title: string;
  tool:
    | "lesson-plan"
    | "grammar"
    | "worksheet"
    | "differentiation"
    | "test"
    | "reading"
    | "game"
    | "assessment"
    | "living-textbook";
  grade: GradeLevel;
  level: EnglishLevel;
  topic: string;
  createdAt: string;
  mode: "demo" | "live";
  summary: string;
  content: unknown;
}

export interface StudentProgressState {
  completedLessons: number;
  quizScores: { label: string; score: number; date: string }[];
  vocabularyLearned: number;
  streakDays: number;
  totalMinutes: number;
  skills: {
    speaking: number;
    grammar: number;
    vocabulary: number;
    reading: number;
    listening: number;
    writing: number;
  };
  completedModuleIds: string[];
  masteredWords: string[];
}

export interface LessonPlanOutput {
  title: string;
  grade: GradeLevel;
  level: EnglishLevel;
  duration: string;
  format: string;
  objectives: string[];
  introduction: string;
  warmUp: { title: string; duration: string; instructions: string };
  mainActivities: { step: string; duration: string; description: string; teacherTip: string }[];
  practiceTasks: string[];
  assessment: string;
  reflection: string;
  homework: string;
}

export interface GrammarOutput {
  topic: string;
  level: EnglishLevel;
  overview: string;
  rules: { title: string; formula: string; note: string }[];
  examples: { sentence: string; explanation: string }[];
  comparisonTable: { aspect: string; formA: string; formB: string }[];
  commonMistakes: { incorrect: string; correct: string; reason: string }[];
  exercises: {
    id: string;
    prompt: string;
    options?: string[];
    answer: string;
    explanation: string;
  }[];
}

export interface WorksheetOutput {
  title: string;
  grade: GradeLevel;
  level: EnglishLevel;
  exerciseType: ExerciseType;
  instructions: string;
  questions: {
    id: string;
    number: number;
    type: string;
    prompt: string;
    options?: string[];
    answer: string;
    explanation: string;
  }[];
}

export interface DifferentiationOutput {
  topic: string;
  grade: GradeLevel;
  tiers: {
    tier: "Level 1 — Beginner" | "Level 2 — Intermediate" | "Level 3 — Advanced";
    cefr: EnglishLevel;
    focus: string;
    instructions: string;
    passage: string;
    tasks: { prompt: string; answer: string }[];
  }[];
}

export interface TestOutput {
  title: string;
  grade: GradeLevel;
  level: EnglishLevel;
  totalPoints: number;
  duration: string;
  sections: {
    sectionTitle: string;
    type: "mcq" | "true_false" | "gap_fill" | "matching" | "short_answer";
    pointsPerItem: number;
    items: {
      id: string;
      prompt: string;
      options?: string[];
      pairTarget?: string;
      answer: string;
      explanation: string;
    }[];
  }[];
  scoringGuide: { band: string; range: string; descriptor: string }[];
}

export interface ReadingOutput {
  title: string;
  grade: GradeLevel;
  level: EnglishLevel;
  wordCount: number;
  passage: string;
  vocabulary: { word: string; partOfSpeech: string; definition: string; example: string }[];
  comprehensionQuestions: {
    id: string;
    question: string;
    options: string[];
    answer: string;
    explanation: string;
  }[];
  discussionQuestions: string[];
}

export interface GameOutput {
  title: string;
  gameType:
    | "Word Matching"
    | "Grammar Challenge"
    | "Vocabulary Quiz"
    | "Sentence Building"
    | "Guess the Word"
    | "Multiple-Choice Competition";
  level: EnglishLevel;
  rules: string;
  items: {
    id: string;
    prompt: string;
    hint?: string;
    left?: string;
    right?: string;
    scrambledWords?: string[];
    options?: string[];
    answer: string;
    explanation: string;
  }[];
}

export interface AssessmentOutput {
  title: string;
  grade: GradeLevel;
  level: EnglishLevel;
  learningObjectives: string[];
  criteria: {
    criterion: string;
    weight: string;
    descriptors: {
      excellent: string;
      proficient: string;
      developing: string;
      beginning: string;
    };
  }[];
  evaluationTemplate: {
    fields: string[];
    feedbackPrompts: string[];
  };
}

export interface LivingTextbookLesson {
  id: string;
  sourceTitle: string;
  sourceType: "image" | "pdf" | "text" | "topic";
  mode: "demo" | "live";
  grade: GradeLevel;
  level: EnglishLevel;
  analysis: {
    mainTopic: string;
    complexity: string;
    estimatedMinutes: number;
    keyStructuresCount: number;
    vocabularyCount: number;
    objectives: string[];
  };
  overview: {
    summary: string;
    mainIdeas: string[];
    objectives: string[];
  };
  vocabulary: {
    word: string;
    phonetic: string;
    partOfSpeech: string;
    definition: string;
    translationKz: string;
    example: string;
  }[];
  grammar: {
    structure: string;
    explanation: string;
    examples: string[];
    practice: {
      id: string;
      prompt: string;
      options: string[];
      answer: string;
      explanation: string;
    }[];
  }[];
  reading: {
    original: string;
    simplified: string;
    advanced: string;
  };
  speaking: {
    discussionQuestions: string[];
    conversationPrompts: { roleA: string; roleB: string; scenario: string }[];
    retellingKeywords: string[];
  };
  exercises: {
    mcq: { id: string; prompt: string; options: string[]; answer: string; explanation: string }[];
    gapFill: { id: string; sentence: string; blankHint: string; answer: string; explanation: string }[];
    matching: { id: string; term: string; definition: string }[];
    trueFalse: { id: string; statement: string; answer: "True" | "False"; explanation: string }[];
    shortAnswer: { id: string; prompt: string; sampleAnswer: string; keywords: string[]; explanation: string }[];
  };
  games: {
    matchingPairs: { id: string; word: string; clue: string }[];
    grammarChallenge: { id: string; prompt: string; options: string[]; answer: string; explanation: string }[];
    rapidQuiz: { id: string; question: string; options: string[]; answer: string; explanation: string }[];
  };
  listening: {
    title: string;
    transcript: string;
    questions: { id: string; question: string; options: string[]; answer: string; explanation: string }[];
  };
}
