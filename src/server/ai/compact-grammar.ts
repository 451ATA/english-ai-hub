import type { JsonSchema } from "../../lib/schema.ts";

/**
 * A llama.cpp grammar for JSON on one line.
 * The grammar that comes with the engine makes the model write indentation too,
 * and on a laptop every invisible token costs time.
 */
export function compactGrammar(schema: JsonSchema): string {
  const rules: string[] = [
    // Never empty and never begins with a bracket or a list mark, which models like to put there.
    'text ::= "\\"" [^"\\\\\\x7F\\x00-\\x20\\x5B\\x5D<>{}:;,.|/*#-] char* "\\""',
    'char ::= [^"\\\\\\x7F\\x00-\\x1F] | "\\\\" ["\\\\/n]',
    'integer ::= "-"? ("0" | [1-9] [0-9]{0,5})',
    'boolean ::= "true" | "false"',
  ];
  const literal = (value: string) => JSON.stringify(JSON.stringify(value));
  const add = (body: string) => {
    const name = `r${rules.length}`;
    rules.push(`${name} ::= ${body}`);
    return name;
  };
  const visit = (node: JsonSchema): string => {
    if ("enum" in node) return add(node.enum.map(literal).join(" | "));
    switch (node.type) {
      case "string":
        return "text";
      case "integer":
      case "boolean":
        return node.type;
      case "array": {
        const item = visit(node.items);
        const min = node.minItems ?? 0;
        const max = node.maxItems ?? 50;
        const filled = `${item} (", " ${item}){${Math.max(0, min - 1)},${Math.max(0, max - 1)}}`;
        return add(`"[" ${min > 0 ? filled : `(${filled})?`} "]"`);
      }
      case "object": {
        const fields = Object.entries(node.properties).map(
          ([key, child], i) => `${JSON.stringify(`${i ? ", " : ""}${JSON.stringify(key)}: `)} ${visit(child)}`,
        );
        return add(`"{" ${fields.join(" ")} "}"`);
      }
    }
  };
  return [`root ::= ${visit(schema)}`, ...rules].join("\n");
}

/** The same shape in words. A model that knows what comes next does not stumble at the start of a list. */
export function describeShape(schema: JsonSchema): string {
  if ("enum" in schema) return schema.enum.map((value) => JSON.stringify(value)).join(" or ");
  if (schema.type === "array") {
    const { minItems: min = 0, maxItems: max = 50 } = schema;
    return `[${describeShape(schema.items)}, …] (${min === max ? max : `${min}–${max}`} items)`;
  }
  if (schema.type === "object") {
    return `{${Object.entries(schema.properties)
      .map(([key, child]) => `${JSON.stringify(key)}: ${describeShape(child)}`)
      .join(", ")}}`;
  }
  return schema.type;
}
