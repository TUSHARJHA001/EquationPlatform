import { sampleExpression } from "../../equations/equationCompiler";
import type { PlotlyTrace as PlotTrace, GraphRange } from "../../../types";
import type { Variable } from "../../../types";
import { varMap } from "../graphUtils";

export function buildCartesianTrace(
  expression: string,
  variables: Variable[],
  range: GraphRange,
  color: string,
  name: string,
  mode: "lines" | "markers" | "lines+markers" = "lines",
  shape: "linear" | "spline" | "hv" = "linear",
): PlotTrace {
  const scope = varMap(variables);
  const { x, y } = sampleExpression(
    expression,
    scope,
    range.xMin,
    range.xMax,
    range.resolution,
  );

  return {
    x,
    y: y as number[],
    type: "scatter",
    mode,
    name,
    line: { color, width: 2.5, shape },
    marker: { color, size: 5 },
    hovertemplate: `<b>${name}</b><br>x: %{x:.3f}<br>y: %{y:.3f}<extra></extra>`,
  };
}
