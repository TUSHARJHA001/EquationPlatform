import { compileExpression } from "../equations/equationCompiler";
import type { Variable } from "../../types";

export function varMap(variables: Variable[]): Record<string, number> {
  return Object.fromEntries(variables.map((v) => [v.name, v.value]));
}

/**
 * Create a grid of points for 2D functions
 */
export function createGrid2D(
  xMin: number,
  xMax: number,
  yMin: number,
  yMax: number,
  resolutionX: number,
  resolutionY: number,
): { x: number[]; y: number[]; z: number[][] } {
  const xs: number[] = [];
  const ys: number[] = [];
  const stepX = (xMax - xMin) / (resolutionX - 1);
  const stepY = (yMax - yMin) / (resolutionY - 1);

  for (let i = 0; i < resolutionX; i++) {
    xs.push(xMin + i * stepX);
  }
  for (let i = 0; i < resolutionY; i++) {
    ys.push(yMin + i * stepY);
  }

  const z: number[][] = Array(resolutionY)
    .fill(null)
    .map(() => Array(resolutionX).fill(NaN));

  return { x: xs, y: ys, z };
}

/**
 * Evaluate a 2-variable function over a grid
 */
export function evaluateGrid(
  expression: string,
  xGrid: number[],
  yGrid: number[],
  variables: Record<string, number>,
  variableNameX = "x",
  variableNameY = "y",
): number[][] {
  const fn = compileExpression(expression);
  if (!fn) return Array(yGrid.length).fill(Array(xGrid.length).fill(NaN));

  const z: number[][] = [];
  for (const y of yGrid) {
    const row: number[] = [];
    for (const x of xGrid) {
      const val = fn.evaluate({
        ...variables,
        [variableNameX]: x,
        [variableNameY]: y,
      });
      row.push(isFinite(val) ? val : NaN);
    }
    z.push(row);
  }
  return z;
}

/**
 * Generate points for parametric curve
 */
export function generateParametric(
  xExpr: string,
  yExpr: string,
  tMin: number,
  tMax: number,
  resolution: number,
  variables: Record<string, number>,
): { x: number[]; y: number[] } {
  const xFn = compileExpression(xExpr);
  const yFn = compileExpression(yExpr);
  if (!xFn || !yFn) return { x: [], y: [] };

  const xs: number[] = [];
  const ys: number[] = [];
  const step = (tMax - tMin) / (resolution - 1);

  for (let i = 0; i < resolution; i++) {
    const t = tMin + i * step;
    const x = xFn.evaluate({ ...variables, t });
    const y = yFn.evaluate({ ...variables, t });
    if (isFinite(x) && isFinite(y)) {
      xs.push(x);
      ys.push(y);
    }
  }
  return { x: xs, y: ys };
}

/**
 * Sample resolution control for performance
 */
export function getOptimalResolution(
  dimension: "2d" | "3d",
  complexity: "low" | "medium" | "high",
): number {
  const resolutions = {
    "2d": { low: 200, medium: 400, high: 800 },
    "3d": { low: 30, medium: 50, high: 80 },
  };
  return resolutions[dimension][complexity];
}
