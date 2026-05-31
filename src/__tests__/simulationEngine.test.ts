import { describe, it, expect } from "vitest";
import { runSimulation, validateExpression } from "../lib/simulationEngine";
import type { SimulationModel } from "../types";

const hookesModel: SimulationModel = {
  id: "test-hookes",
  name: "Hooke's Law Test",
  description: "Test",
  variables: [
    {
      id: "k",
      name: "k",
      label: "Spring Constant",
      value: 10,
      min: 1,
      max: 100,
      step: 1,
      unit: "N/m",
    },
    {
      id: "x",
      name: "x",
      label: "Displacement",
      value: 0.5,
      min: 0,
      max: 2,
      step: 0.01,
      unit: "m",
    },
  ],
  equations: [
    {
      id: "F",
      expression: "k * x",
      outputName: "Force",
      unit: "N",
      color: "#22d3ee",
    },
    {
      id: "PE",
      expression: "0.5 * k * x^2",
      outputName: "PotentialEnergy",
      unit: "J",
      color: "#818cf8",
    },
  ],
  chartConfig: {
    type: "line",
    xAxis: {
      variableId: "x",
      label: "Displacement",
      min: 0,
      max: 2,
      points: 10,
    },
    yAxes: ["Force", "PotentialEnergy"],
  },
};

describe("runSimulation", () => {
  it("computes correct metric values", () => {
    const result = runSimulation(hookesModel);
    expect(result.metrics).toHaveLength(2);
    const force = result.metrics.find((m) => m.name === "Force");
    expect(force?.value).toBeCloseTo(5.0); // 10 * 0.5
    const pe = result.metrics.find((m) => m.name === "PotentialEnergy");
    expect(pe?.value).toBeCloseTo(1.25); // 0.5 * 10 * 0.25
  });

  it("generates chart data with correct length", () => {
    const result = runSimulation(hookesModel);
    expect(result.data.length).toBe(11); // 0..10 inclusive
    expect(result.data[0]).toHaveProperty("Displacement");
    expect(result.data[0]).toHaveProperty("Force");
  });

  it("handles division-by-zero gracefully", () => {
    const model: SimulationModel = {
      ...hookesModel,
      equations: [
        {
          id: "bad",
          expression: "1 / x",
          outputName: "Inv",
          unit: "",
          color: "#fff",
        },
      ],
    };
    // x=0 would cause divide by zero — engine should produce error or 0
    const zeroModel = {
      ...model,
      variables: model.variables.map((v) =>
        v.id === "x" ? { ...v, value: 0 } : v,
      ),
    };
    const result = runSimulation(zeroModel);
    const metric = result.metrics[0];
    expect(metric.error || metric.value).toBeTruthy(); // either error flag or some value
  });
});

describe("validateExpression", () => {
  it("validates correct expression", () => {
    const r = validateExpression("k * x", ["k", "x"]);
    expect(r.valid).toBe(true);
  });
  it("rejects empty expression", () => {
    const r = validateExpression("", ["x"]);
    expect(r.valid).toBe(false);
  });
  it("rejects unknown variable", () => {
    const r = validateExpression("k * z", ["k", "x"]);
    expect(r.valid).toBe(false);
    expect(r.error).toContain("z");
  });
  it("rejects syntax error", () => {
    const r = validateExpression("k * (", ["k"]);
    expect(r.valid).toBe(false);
  });
  it("accepts mathjs built-ins", () => {
    const r = validateExpression("sin(x) + pi", ["x"]);
    expect(r.valid).toBe(true);
  });
});
