import {
  BarChart3,
  BookOpen,
  BookOpenText,
  ClipboardCheck,
  Gamepad2,
  Headphones,
  Layers3,
  Library,
  ListChecks,
  MessagesSquare,
  NotebookPen,
  PenLine,
  Presentation,
  Puzzle,
  ScanText,
  SpellCheck2,
  Table2,
  WholeWord,
  type LucideIcon,
} from "lucide-react";
import type { ZoneId } from "@/lib/i18n";
import type { ToolId } from "@/types";

export const TOOL_ICONS: Record<ToolId, LucideIcon> = {
  "lesson-plan": NotebookPen,
  worksheet: ListChecks,
  test: ClipboardCheck,
  grammar: SpellCheck2,
  reading: BookOpenText,
  differentiation: Layers3,
  game: Puzzle,
  assessment: Table2,
};

export const ZONE_ICONS: Record<ZoneId, LucideIcon> = {
  speaking: MessagesSquare,
  writing: PenLine,
  grammar: SpellCheck2,
  vocabulary: WholeWord,
  reading: BookOpen,
  listening: Headphones,
  games: Gamepad2,
};

export const PAGE_ICONS = { teacher: Presentation, student: PenLine, textbook: ScanText, library: Library, progress: BarChart3 };
