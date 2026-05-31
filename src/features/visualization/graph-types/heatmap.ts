import { compileExpression } from "../../equations/equationCompiler";
import type { PlotlyTrace as PlotTrace, GraphRange } from "../../../types";
import type { Variable } from "../../../types";
import { varMap, createGrid2D, evaluateGrid } from "../graphUtils";
import { getGraphTheme } from "../graphTheme";

export function buildHeatmapTrace(
  expression: string,
  variables: Variable[],
  range: GraphRange,
  color: string,
  name: string,
): PlotTrace {
  const scope = varMap(variables);
  const theme = getGraphTheme();
  const resolution = 60;
  const yMin = -10;
  const yMax = 10;

  const { x, y } = createGrid2D(
    range.xMin,
    range.xMax,
    yMin,
    yMax,
    resolution,
    resolution,
  );

  const z = evaluateGrid(expression, x, y, scope);

  return {
    z,
    x,
    y,
    type: "heatmap",
    name,
    colorscale: theme.heatmapColorscale,
    showscale: true,
    colorbar: {
      title: "intensity",
      titleside: "right",
      titlefont: { size: 10, color: theme.textColor },
      tickfont: { size: 9, color: theme.textColor },
    },
    hovertemplate: `x: %{x:.2f}<br>y: %{y:.2f}<br>value: %{z:.3f}<extra></extra>`,
  } as any;
}
