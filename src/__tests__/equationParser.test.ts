import { describe, it, expect } from "vitest";
import {
  parseEquation,
  normalizeExpression,
  extractVariables,
  buildDefaultVariables,
} from "../features/equations/equationParser";

describe("normalizeExpression", () => {
  it("strips y= prefix", () => {
    expect(normalizeExpression("y = x^2")).toBe("x^2");
  });
  it("strips f(x)= prefix", () => {
    expect(normalizeExpression("f(x) = sin(x)")).toBe("sin(x)");
  });
  it("handles implicit multiplication: 2x", () => {
    expect(normalizeExpression("2x")).toBe("2*x");
  });
  it("handles implicit multiplication: ax", () => {
    const result = normalizeExpression("ax");
    expect(result).toBe("a*x");
  });
  it("converts x2 to x^2", () => {
    expect(normalizeExpression("x2")).toContain("^2");
  });
});

describe("extractVariables", () => {
  it("extracts free variables, excluding x and math constants", () => {
    const vars = extractVariables("a * sin(b * x) + c");
    expect(vars).toContain("a");
    expect(vars).toContain("b");
    expect(vars).toContain("c");
    expect(vars).not.toContain("x");
    expect(vars).not.toContain("sin");
  });
  it("returns empty for pure x expression", () => {
    const vars = extractVariables("x^2 + sin(x)");
    expect(vars).toHaveLength(0);
  });
});

describe("parseEquation", () => {
  it("parses valid equation", () => {
    const r = parseEquation("y = x^2");
    expect(r.isValid).toBe(true);
    expect(r.expression).toBe("x^2");
    expect(r.error).toBeUndefined();
  });
  it("rejects empty input", () => {
    const r = parseEquation("");
    expect(r.isValid).toBe(false);
  });
  it("rejects invalid expression", () => {
    const r = parseEquation("y = sin(");
    expect(r.isValid).toBe(false);
    expect(r.error).toBeTruthy();
  });
  it("extracts variable names", () => {
    const r = parseEquation("y = a * sin(b * x)");
    expect(r.variables).toContain("a");
    expect(r.variables).toContain("b");
  });
});

describe("buildDefaultVariables", () => {
  it("creates new variables with defaults", () => {
    const vars = buildDefaultVariables(["a", "b"]);
    expect(vars).toHaveLength(2);
    expect(vars[0].name).toBe("a");
    expect(vars[0].value).toBe(1);
    expect(vars[0].min).toBe(-10);
  });
  it("preserves existing variable values", () => {
    const existing = [{ name: "a", value: 5, min: 0, max: 10, step: 0.1 }];
    const vars = buildDefaultVariables(["a", "b"], existing);
    expect(vars[0].value).toBe(5);
    expect(vars[1].value).toBe(1);
  });
});
