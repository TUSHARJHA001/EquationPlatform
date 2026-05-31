import { describe, it, expect } from "vitest";
import { deriveResults } from "../features/results/derivedValues";

describe("deriveResults", () => {
  it("returns empty for blank expression", () => {
    const r = deriveResults("", [], -10, 10);
    expect(r).toHaveLength(0);
  });

  it("computes y-intercept for x^2", () => {
    const r = deriveResults("x^2", [], -10, 10);
    const intercept = r.find((x) => x.label === "y-intercept");
    expect(intercept).toBeTruthy();
    expect(intercept?.value).toBe("0");
  });

  it("detects zero crossings for sin(x)", () => {
    const r = deriveResults("sin(x)", [], 0, 7);
    const crossings = r.find((x) => x.label === "Zero crossings");
    expect(crossings).toBeTruthy();
    expect(parseInt(crossings?.value ?? "0")).toBeGreaterThan(0);
  });

  it("returns maximum for a parabola", () => {
    const r = deriveResults("-(x^2)", [], -5, 5);
    const max = r.find((x) => x.label === "Maximum");
    expect(max).toBeTruthy();
    const maxVal = parseFloat(max?.value ?? "0");
    expect(maxVal).toBeCloseTo(0, 1);
  });
});
