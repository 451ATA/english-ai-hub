/**
 * The small subset of JSON Schema that every AI provider here understands.
 * The local engine compiles it into a grammar, so the model cannot break the
 * structure. Cloud answers are only asked to follow it, so `conform` repairs them.
 */
export type JsonSchema =
  | { type: "string" }
  | { type: "integer" }
  | { type: "boolean" }
  | { enum: readonly string[] }
  | { type: "array"; items: JsonSchema; minItems?: number; maxItems?: number }
  | { type: "object"; properties: Record<string, JsonSchema> };

export const text = { type: "string" } as const;
export const integer = { type: "integer" } as const;
export const bool = { type: "boolean" } as const;

export const list = (items: JsonSchema, min: number, max = min): JsonSchema => ({
  type: "array",
  items,
  minItems: min,
  maxItems: max,
});

export const object = (properties: Record<string, JsonSchema>): JsonSchema => ({
  type: "object",
  properties,
});

/** Force any value into the shape of the schema, so rendering never meets a surprise. */
export function conform(schema: JsonSchema, value: unknown): unknown {
  if ("enum" in schema) {
    return schema.enum.includes(value as string) ? value : schema.enum[0];
  }
  switch (schema.type) {
    case "string":
      // Small models like to begin a line with a list mark.
      if (typeof value === "string") return value.trim().replace(/^(?:[>•*–-]|\d+[.)])\s+/, "");
      if (typeof value === "number" || typeof value === "boolean") return String(value);
      if (Array.isArray(value)) return value.filter((v) => typeof v === "string").join("\n");
      return "";
    case "integer": {
      const n = typeof value === "string" ? parseInt(value, 10) : Number(value);
      return Number.isFinite(n) ? Math.round(n) : 0;
    }
    case "boolean":
      return typeof value === "string" ? value.toLowerCase() === "true" : Boolean(value);
    case "array": {
      const items = Array.isArray(value) ? value : [];
      return items.slice(0, schema.maxItems ?? 50).map((item) => conform(schema.items, item));
    }
    case "object": {
      const source = value && typeof value === "object" ? (value as Record<string, unknown>) : {};
      return Object.fromEntries(
        Object.entries(schema.properties).map(([key, child]) => [key, conform(child, source[key])])
      );
    }
  }
}
