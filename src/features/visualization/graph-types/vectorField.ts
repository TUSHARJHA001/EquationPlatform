import { compileExpression } from "../../equations/equationCompiler";
import type { PlotlyTrace as PlotTrace } from "../../../types";
import type { Variable } from "../../../types";
import { varMap } from "../graphUtils";
import { getGraphTheme } from "../graphTheme";

export function buildVectorFieldTrace(
  uExpr: string,
  vExpr: string,
  variables: Variable[],
  xMin: number,
  xMax: number,
  yMin: number,
  yMax: number,
  color: string,
  name: string,
  gridSize: number = 15,
): PlotTrace {
  const scope = varMap(variables);
  const theme = getGraphTheme();
  const uFn = compileExpression(uExpr);
  const vFn = compileExpression(vExpr);

  if (!uFn || !vFn) {
    return { u: [], v: [], type: "cone", name } as any;
  }

  const xs: number[] = [];
  const ys: number[] = [];
  const us: number[] = [];
  const vs: number[] = [];

  const stepX = (xMax - xMin) / (gridSize - 1);
  const stepY = (yMax - yMin) / (gridSize - 1);

  for (let i = 0; i < gridSize; i++) {
    const x = xMin + i * stepX;
    for (let j = 0; j < gridSize; j++) {
      const y = yMin + j * stepY;
      const u = uFn.evaluate({ ...scope, x, y });
      const v = vFn.evaluate({ ...scope, x, y });

      if (isFinite(u) && isFinite(v)) {
        xs.push(x);
        ys.push(y);
        us.push(u);
        vs.push(v);
      }
    }
  }

  return {
    type: "cone",
    x: xs,
    y: ys,
    u: us,
    v: vs,
    name,
    colorscale: theme.surfaceColorscale,
    sizemode: "scaled",
    sizeref: Math.max(...us.map(Math.abs), ...vs.map(Math.abs)) * 0.5,
    showscale: true,
    colorbar: {
      title: "magnitude",
      titleside: "right",
      titlefont: { size: 10, color: theme.textColor },
      tickfont: { size: 9, color: theme.textColor },
    },
    hovertemplate: `(x,y): (%{x:.2f}, %{y:.2f})<br>vector: (%{u:.2f}, %{v:.2f})<extra></extra>`,
  } as any;
}
