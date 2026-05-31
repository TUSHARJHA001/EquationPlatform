import { compileExpression } from "../../equations/equationCompiler";
import type { PlotlyTrace as PlotTrace, GraphRange } from "../../../types";
import type { Variable } from "../../../types";
import { varMap, createGrid2D, evaluateGrid } from "../graphUtils";
import { getGraphTheme } from "../graphTheme";

export function buildSurface3DTrace(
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

  const { x, y, z } = createGrid2D(
    range.xMin,
    range.xMax,
    yMin,
    yMax,
    resolution,
    resolution,
  );

  const zValues = evaluateGrid(expression, x, y, scope);

  return {
    z: zValues,
    x,
    y,
    type: "surface",
    name,
    colorscale: theme.surfaceColorscale,
    opacity: theme.surfaceOpacity,
    showscale: true,
    colorbar: {
      title: "z-value",
      titleside: "right",
      titlefont: { size: 10, color: theme.textColor },
      tickfont: { size: 9, color: theme.textColor },
    },
    contours: {
      z: {
        show: true,
        usecolormap: true,
        highlightcolor: "#ffffff",
        project: { z: true },
      },
    },
    lighting: {
      ambient: 0.6,
      diffuse: 0.8,
      specular: 0.5,
    },
    lightposition: {
      x: 100,
      y: 100,
      z: 200,
    },
    hovertemplate: `x: %{x:.2f}<br>y: %{y:.2f}<br>z: %{z:.3f}<extra></extra>`,
  } as any;
}
