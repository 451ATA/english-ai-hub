export type Language = "en" | "kz";
export type EnglishLevel = "A1" | "A2" | "B1" | "B2";
export type GradeLevel = 5 | 6 | 7 | 8 | 9 | 10 | 11;

export const LEVELS: EnglishLevel[] = ["A1", "A2", "B1", "B2"];
export const GRADES: GradeLevel[] = [5, 6, 7, 8, 9, 10, 11];

/** The class a teacher is preparing for. Every tool reads it. */
export interface ClassProfile {
  grade: GradeLevel;
  level: EnglishLevel;
  topic: string;
}

export type ToolId =
  | "lesson-plan"
  | "grammar"
  | "worksheet"
  | "differentiation"
  | "test"
  | "reading"
  | "game"
  | "assessment";

/** Who wrote the content: a model on this computer, a cloud model, or built-in rules and templates. */
export type EngineKind = "local" | "cloud" | "builtin";

export interface EngineStatus {
  kind: EngineKind;
  label: string;
  local: {
    supported: boolean;
    state: "missing" | "downloading" | "ready" | "loading" | "loaded" | "error";
    model: string | null;
    /** Percent of the file, while it is being downloaded. */
    progress?: number;
    error?: string;
  };
  cloud: { configured: boolean; label: string | null };
}

export interface SavedMaterial {
  id: string;
  title: string;
  tool: ToolId | "living-textbook";
  grade: GradeLevel;
  level: EnglishLevel;
  topic: string;
  createdAt: string;
  /** "live" means a model wrote it, "demo" means it came from a built-in template. */
  mode: "demo" | "live";
  summary: string;
  content: unknown;
}

export type Skill = "speaking" | "grammar" | "vocabulary" | "reading" | "listening" | "writing";
export const SKILLS: Skill[] = ["speaking", "listening", "reading", "writing", "grammar", "vocabulary"];

export interface PracticeResult {
  skill: Skill;
  label: string;
  /** 0–100 */
  score: number;
  /** ISO date and time */
  at: string;
}

export interface StudentProgress {
  results: PracticeResult[];
  words: string[];
}
