import { compileExpression } from "../../equations/equationCompiler";
import type { PlotlyTrace as PlotTrace } from "../../../types";
import type { Variable } from "../../../types";
import { varMap } from "../graphUtils";
import { getGraphTheme } from "../graphTheme";

export function buildScatter3DTrace(
  xExpr: string,
  yExpr: string,
  zExpr: string,
  variables: Variable[],
  range: {
    xMin: number;
    xMax: number;
    yMin: number;
    yMax: number;
    zMin: number;
    zMax: number;
    resolution: number;
  },
  color: string,
  name: string,
): PlotTrace {
  const scope = varMap(variables);
  const theme = getGraphTheme();
  const steps = range.resolution;

  const xFn = compileExpression(xExpr);
  const yFn = compileExpression(yExpr);
  const zFn = compileExpression(zExpr);

  if (!xFn || !yFn || !zFn) {
    return {
      x: [],
      y: [],
      z: [],
      type: "scatter3d",
      mode: "markers",
      name,
    } as any;
  }

  const xs: number[] = [];
  const ys: number[] = [];
  const zs: number[] = [];
  const tStep = (range.xMax - range.xMin) / (steps - 1);

  for (let i = 0; i < steps; i++) {
    const t = range.xMin + i * tStep;
    const x = xFn.evaluate({ ...scope, t });
    const y = yFn.evaluate({ ...scope, t });
    const z = zFn.evaluate({ ...scope, t });
    if (isFinite(x) && isFinite(y) && isFinite(z)) {
      xs.push(x);
      ys.push(y);
      zs.push(z);
    }
  }

  return {
    x: xs,
    y: ys,
    z: zs,
    type: "scatter3d",
    mode: "markers",
    name,
    marker: {
      size: theme.markerSize,
      color,
      opacity: 0.8,
      symbol: "circle",
    },
    hovertemplate: `x: %{x:.3f}<br>y: %{y:.3f}<br>z: %{z:.3f}<extra></extra>`,
  } as any;
}
