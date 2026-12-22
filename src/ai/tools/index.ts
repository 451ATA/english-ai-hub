import type { ToolId } from "../../types/index.ts";
import { assessment } from "./assessment.ts";
import { differentiation } from "./differentiation.ts";
import { game } from "./game.ts";
import { grammar } from "./grammar.ts";
import { lessonPlan } from "./lesson-plan.ts";
import { reading } from "./reading.ts";
import { test } from "./test.ts";
import type { Tool } from "./types.ts";
import { worksheet } from "./worksheet.ts";

export const TOOLS: Tool[] = [lessonPlan, worksheet, test, grammar, reading, differentiation, game, assessment];

export const getTool = (id: string): Tool | undefined => TOOLS.find((tool) => tool.id === id);

export const isToolId = (id: string | null | undefined): id is ToolId => Boolean(id && getTool(id));

export const initialOptions = (tool: Tool) => Object.fromEntries(tool.options.map((o) => [o.key, o.initial]));
