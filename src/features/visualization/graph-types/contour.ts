import { compileExpression } from "../../equations/equationCompiler";
import type { PlotlyTrace as PlotTrace, GraphRange } from "../../../types";
import type { Variable } from "../../../types";
import { varMap, createGrid2D, evaluateGrid } from "../graphUtils";
import { getGraphTheme } from "../graphTheme";

export function buildContourTrace(
  expression: string,
  variables: Variable[],
  range: GraphRange,
  color: string,
  name: string,
): PlotTrace {
  const scope = varMap(variables);
  const theme = getGraphTheme();

  // Default y-range if not specified
  const yMin = -10;
  const yMax = 10;
  const resolution = 50;

  const { x, y, z } = createGrid2D(
    range.xMin,
    range.xMax,
    yMin,
    yMax,
    resolution,
    resolution,
  );

  const fn = compileExpression(expression);
  if (!fn) {
    return {
      z: [[]],
      type: "contour",
      name,
      colorscale: theme.contourColorscale,
    } as any;
  }

  const zValues = evaluateGrid(expression, x, y, scope);

  return {
    z: zValues,
    x,
    y,
    type: "contour",
    name,
    colorscale: theme.contourColorscale,
    contours: {
      coloring: "heatmap",
      showlabels: true,
      labelfont: { size: 10, color: theme.textColor },
    },
    colorbar: {
      title: "z-value",
      titleside: "right",
      titlefont: { size: 10, color: theme.textColor },
      tickfont: { size: 9, color: theme.textColor },
    },
    hovertemplate: `x: %{x:.2f}<br>y: %{y:.2f}<br>z: %{z:.3f}<extra></extra>`,
  } as any;
}
