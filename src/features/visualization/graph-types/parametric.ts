import { compileExpression } from "../../equations/equationCompiler";
import type { PlotlyTrace as PlotTrace, GraphRange } from "../../../types";
import type { Variable } from "../../../types";
import { varMap } from "../graphUtils";

export function buildParametricTrace(
  xExpr: string,
  yExpr: string,
  variables: Variable[],
  range: GraphRange,
  color: string,
  name: string,
): PlotTrace {
  const scope = varMap(variables);
  const xFn = compileExpression(xExpr);
  const yFn = compileExpression(yExpr);

  if (!xFn || !yFn) {
    return { x: [], y: [], type: "scatter", mode: "lines", name };
  }

  const xs: number[] = [];
  const ys: number[] = [];
  const steps = range.resolution;
  const tMin = range.xMin;
  const tMax = range.xMax;
  const step = (tMax - tMin) / (steps - 1);

  for (let i = 0; i < steps; i++) {
    const t = tMin + i * step;
    const x = xFn.evaluate({ ...scope, t });
    const y = yFn.evaluate({ ...scope, t });
    if (isFinite(x) && isFinite(y)) {
      xs.push(x);
      ys.push(y);
    }
  }

  return {
    x: xs,
    y: ys,
    type: "scatter",
    mode: "lines",
    name,
    line: { color, width: 2.5, shape: "spline" },
    hovertemplate: `t: %{x:.3f}<br>f(t): %{y:.3f}<extra></extra>`,
  };
}
