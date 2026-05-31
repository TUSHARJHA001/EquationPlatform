import { create, all } from "mathjs";
import type { ParsedEquation, SimpleVariable } from "../../types";

const math = create(all, {});

/**
 * Reserved symbols/functions
 */
const RESERVED = new Set([
  "x",
  "pi",
  "e",
  "i",
  "Infinity",

  "sin",
  "cos",
  "tan",
  "asin",
  "acos",
  "atan",
  "atan2",

  "sinh",
  "cosh",
  "tanh",

  "log",
  "log2",
  "log10",
  "ln",
  "exp",

  "sqrt",
  "cbrt",
  "abs",
  "sign",
  "ceil",
  "floor",
  "round",

  "min",
  "max",
  "mod",
  "pow",
]);

const FUNCTIONS = [
  "sin",
  "cos",
  "tan",
  "asin",
  "acos",
  "atan",
  "atan2",
  "sinh",
  "cosh",
  "tanh",
  "log",
  "log2",
  "log10",
  "ln",
  "exp",
  "sqrt",
  "cbrt",
  "abs",
  "sign",
  "ceil",
  "floor",
  "round",
  "min",
  "max",
  "mod",
  "pow",
];

/**
 * Normalize expression
 */
export function normalizeExpression(raw: string): string {
  let expr = raw.trim();

  // Remove y= or f(x)=
  expr = expr.replace(/^\s*[a-zA-Z]+\s*\([^)]*\)\s*=\s*/, "");

  expr = expr.replace(/^\s*[a-zA-Z]+\s*=\s*/, "");

  // remove spaces
  expr = expr.replace(/\s+/g, "");

  // normalize minus
  expr = expr.replace(/−/g, "-");

  /**
   * IMPLICIT MULTIPLICATION
   */

  // 2x => 2*x
  expr = expr.replace(/(\d)([a-zA-Z])/g, "$1*$2");

  // 2( => 2*(
  expr = expr.replace(/(\d)\(/g, "$1*(");

  // )( => )*(
  expr = expr.replace(/\)\(/g, ")*(");

  // )x => )*x
  expr = expr.replace(/\)([a-zA-Z])/g, ")*$1");

  /**
   * IMPORTANT:
   * ONLY split single-letter variables
   *
   * ax => a*x
   * ab => a*b
   *
   * BUT NEVER TOUCH:
   * sin cos tan log sqrt exp
   */

  expr = expr.replace(/\b([a-zA-Z])([a-zA-Z])\b/g, (match) => {
    const FUNCTIONS = [
      "sin",
      "cos",
      "tan",
      "asin",
      "acos",
      "atan",
      "log",
      "log2",
      "log10",
      "sqrt",
      "exp",
      "abs",
      "sinh",
      "cosh",
      "tanh",
    ];

    if (FUNCTIONS.includes(match)) {
      return match;
    }

    return `${match[0]}*${match[1]}`;
  });

  // x2 => x^2
  expr = expr.replace(/([a-zA-Z])(\d+)/g, "$1^$2");

  return expr;
}

/**
 * Extract variables
 */
export function extractVariables(expression: string): string[] {
  const found = new Set<string>();

  try {
    const node = math.parse(expression);

    node.traverse((n: any) => {
      if (n.isSymbolNode) {
        const name = n.name;

        if (
          typeof name === "string" &&
          /^[a-zA-Z][a-zA-Z0-9_]*$/.test(name) &&
          !RESERVED.has(name)
        ) {
          found.add(name);
        }
      }
    });
  } catch {
    const matches = expression.match(/[a-zA-Z][a-zA-Z0-9_]*/g) || [];

    matches.forEach((m) => {
      if (!RESERVED.has(m)) {
        found.add(m);
      }
    });
  }

  return Array.from(found).sort();
}

/**
 * Parse equation
 */
export function parseEquation(raw: string): ParsedEquation {
  if (!raw.trim()) {
    return {
      raw,
      expression: "",
      variables: [],
      isValid: false,
      error: undefined,
    };
  }

  const expression = normalizeExpression(raw);

  try {
    const compiled = math.compile(expression);

    const variableNames = extractVariables(expression);

    const variables = variableNames;

    const scope: Record<string, number> = {
      x: 1,
    };

    variables.forEach((v) => {
      scope[v] = 1;
    });

    compiled.evaluate(scope);

    return {
      raw,
      expression,
      variables,
      isValid: true,
      error: undefined,
    };
  } catch (err: any) {
    return {
      raw,
      expression,
      variables: extractVariables(expression),
      isValid: false,
      error: cleanError(err?.message || "Invalid equation"),
    };
  }
}

/**
 * Cleaner errors
 */
function cleanError(msg: string): string {
  if (msg.includes("Unexpected end")) {
    return "Incomplete equation";
  }

  if (msg.includes("Parenthesis")) {
    return "Mismatched parentheses";
  }

  if (msg.includes("Undefined symbol")) {
    return "Unknown symbol used";
  }

  if (msg.includes("Value expected")) {
    return "Invalid expression";
  }

  return msg.split("\n")[0];
}

/**
 * Build slider variables
 */
export function buildDefaultVariables(
  names: string[],
  existing?: SimpleVariable[],
): SimpleVariable[] {
  return names.map((name) => {
    const prev = existing?.find((v) => v.name === name);

    if (prev) {
      return prev;
    }

    return {
      name,
      value: 1,
      min: -10,
      max: 10,
      step: 0.1,
    };
  });
}
