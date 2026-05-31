import { compileExpression } from "../../equations/equationCompiler";
import type { PlotlyTrace as PlotTrace } from "../../../types";
import type { Variable } from "../../../types";
import { varMap } from "../graphUtils";

export function buildPolarTrace(
  expression: string,
  variables: Variable[],
  color: string,
  name: string,
): PlotTrace {
  const scope = varMap(variables);
  const steps = 600;
  const r: number[] = [];
  const theta: number[] = [];
  const fn = compileExpression(expression);

  if (!fn) {
    return {
      r: [],
      theta: [],
      type: "scatterpolar",
      mode: "lines",
      name,
    } as any;
  }

  for (let i = 0; i <= steps; i++) {
    const rad = (i / steps) * 4 * Math.PI;
    const rVal = fn.evaluate({ ...scope, theta: rad, x: rad });
    if (isFinite(rVal)) {
      theta.push((rad * 180) / Math.PI);
      r.push(rVal);
    }
  }

  return {
    r,
    theta,
    type: "scatterpolar",
    mode: "lines",
    name,
    line: { color, width: 2.5, shape: "spline" },
    hovertemplate: `<b>${name}</b><br>θ: %{theta:.1f}°<br>r: %{r:.3f}<extra></extra>`,
  } as any;
}
