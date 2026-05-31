import type {
  PlotlyTrace as PlotTrace,
  GraphType as GraphTypeId,
  GraphRange,
} from "../../types";
import type { Variable } from "../../types";

// Core graph builders (existing)
import { buildCartesianTrace } from "./graph-types/cartesian";
import { buildParametricTrace } from "./graph-types/parametric";
import { buildPolarTrace } from "./graph-types/polar";
import { buildContourTrace } from "./graph-types/contour";
import { buildHeatmapTrace } from "./graph-types/heatmap";
import { buildSurface3DTrace } from "./graph-types/surface3d";
import { buildScatter3DTrace } from "./graph-types/scatter3d";
import { buildMesh3DTrace, generateTorusMesh } from "./graph-types/mesh3d";
import { buildVectorFieldTrace } from "./graph-types/vectorField";
import { buildWaveformTrace } from "./graph-types/waveform";
import { buildFourierSpectrumTrace, computeFFT } from "./graph-types/fourier";
import { buildComplexPlaneTrace } from "./graph-types/complexPlane";

// Legacy builders
import {
  sampleExpression,
  compileExpression,
} from "../equations/equationCompiler";
import { varMap } from "./graphUtils";

// Helper for legacy graph types
function buildScatterTrace(
  expression: string,
  variables: Variable[],
  range: GraphRange,
  color: string,
  name: string,
): PlotTrace {
  return buildCartesianTrace(
    expression,
    variables,
    range,
    color,
    name,
    "markers",
    "linear",
  );
}

function buildSmoothTrace(
  expression: string,
  variables: Variable[],
  range: GraphRange,
  color: string,
  name: string,
): PlotTrace {
  return buildCartesianTrace(
    expression,
    variables,
    range,
    color,
    name,
    "lines",
    "spline",
  );
}

function buildStepTrace(
  expression: string,
  variables: Variable[],
  range: GraphRange,
  color: string,
  name: string,
): PlotTrace {
  return buildCartesianTrace(
    expression,
    variables,
    range,
    color,
    name,
    "lines",
    "hv",
  );
}

function buildSlopeField(
  expression: string,
  variables: Variable[],
  range: GraphRange,
  color: string,
  name: string,
): PlotTrace[] {
  const scope = varMap(variables);
  const fn = compileExpression(expression);
  if (!fn) return [];

  const gridN = 15;
  const xStep = (range.xMax - range.xMin) / gridN;
  const yStep = 6;
  const arrowLen = xStep * 0.35;

  const xs: (number | null)[] = [];
  const ys: (number | null)[] = [];

  for (let i = 0; i <= gridN; i++) {
    for (let j = -5; j <= 5; j++) {
      const xc = range.xMin + i * xStep;
      const yc = j * yStep;
      const slope = fn.evaluate({ ...scope, x: xc, y: yc });
      if (!isFinite(slope)) continue;

      const angle = Math.atan(slope);
      const dx = arrowLen * Math.cos(angle);
      const dy = arrowLen * Math.sin(angle);

      xs.push(xc - dx, xc + dx, null);
      ys.push(yc - dy, yc + dy, null);
    }
  }

  return [
    {
      x: xs as number[],
      y: ys as number[],
      type: "scatter",
      mode: "lines",
      name,
      line: { color, width: 1.5 },
      hovertemplate: `slope field<extra></extra>`,
    },
  ];
}

function buildHistogram(
  expression: string,
  variables: Variable[],
  range: GraphRange,
  color: string,
  name: string,
): PlotTrace {
  const scope = varMap(variables);
  const { y } = sampleExpression(
    expression,
    scope,
    range.xMin,
    range.xMax,
    range.resolution,
  );
  const values = (y as (number | null)[]).filter(
    (v): v is number => v !== null,
  );

  const numBins = 30;
  const minY = Math.min(...values);
  const maxY = Math.max(...values);
  const binSize = (maxY - minY) / numBins || 1;

  const bins = Array(numBins).fill(0);
  const binCenters: number[] = [];
  for (let i = 0; i < numBins; i++) {
    binCenters.push(minY + (i + 0.5) * binSize);
  }
  values.forEach((v) => {
    const idx = Math.min(Math.floor((v - minY) / binSize), numBins - 1);
    bins[idx]++;
  });

  return {
    x: binCenters,
    y: bins,
    type: "scatter",
    mode: "lines+markers",
    name,
    line: { color, width: 2, shape: "hv" },
    marker: { color, size: 4 },
    fill: "tozeroy",
    fillcolor: color + "26",
    hovertemplate: `y ≈ %{x:.2f}<br>count: %{y}<extra></extra>`,
  };
}

function buildMultiTrace(
  expression: string,
  variables: Variable[],
  range: GraphRange,
  color: string,
  name: string,
  comparisonExpression?: string,
  comparisonVariables?: Variable[],
): PlotTrace[] {
  const traces: PlotTrace[] = [
    buildCartesianTrace(
      expression,
      variables,
      range,
      color,
      name,
      "lines",
      "spline",
    ),
  ];
  if (comparisonExpression && comparisonVariables) {
    traces.push(
      buildCartesianTrace(
        comparisonExpression,
        comparisonVariables,
        range,
        "#10b981",
        "g(x)",
        "lines",
        "spline",
      ),
    );
  }
  return traces;
}

// Main trace builder - dispatches to appropriate graph builder
export function buildTraces(
  expression: string,
  variables: Variable[],
  graphType: GraphTypeId,
  range: GraphRange,
  color: string,
  name = "f(x)",
  comparisonExpression?: string,
  comparisonVariables?: Variable[],
): PlotTrace[] {
  if (!expression) return [];

  switch (graphType) {
    // Legacy/core 2D
    case "cartesian":
      return [
        buildCartesianTrace(
          expression,
          variables,
          range,
          color,
          name,
          "lines",
          "linear",
        ),
      ];
    case "scatter":
      return [buildScatterTrace(expression, variables, range, color, name)];
    case "smooth":
      return [buildSmoothTrace(expression, variables, range, color, name)];
    case "step":
      return [buildStepTrace(expression, variables, range, color, name)];
    case "slopefield":
      return buildSlopeField(expression, variables, range, color, name);
    case "histogram":
      return [buildHistogram(expression, variables, range, color, name)];
    case "multi":
    case "comparison":
      return buildMultiTrace(
        expression,
        variables,
        range,
        color,
        name,
        comparisonExpression,
        comparisonVariables,
      );

    // New graph types
    case "parametric":
      // For parametric, expression should be in format "x(t), y(t)"
      // For simplicity, we'll treat expression as y(t) with x(t)=t
      return [
        buildParametricTrace(
          expression,
          "y(t) = " + expression,
          variables,
          range,
          color,
          name,
        ),
      ];

    case "polar":
      return [buildPolarTrace(expression, variables, color, name)];

    case "contour":
      return [buildContourTrace(expression, variables, range, color, name)];

    case "heatmap":
      return [buildHeatmapTrace(expression, variables, range, color, name)];

    case "surface3d":
      return [buildSurface3DTrace(expression, variables, range, color, name)];

    case "scatter3d":
      // For 3D scatter, we need three expressions: x(t), y(t), z(t)
      // Default: use parametric with t as parameter
      return [
        buildScatter3DTrace(
          expression,
          expression,
          expression,
          variables,
          {
            xMin: range.xMin,
            xMax: range.xMax,
            yMin: -10,
            yMax: 10,
            zMin: -10,
            zMax: 10,
            resolution: range.resolution,
          },
          color,
          name,
        ),
      ];

    case "mesh3d":
      // Generate a torus mesh as example
      const { vertices, faces } = generateTorusMesh(2, 0.8, 40, 40);
      return [buildMesh3DTrace(vertices, faces, color, name)];

    case "vectorfield":
      // Need u and v expressions
      const uExpr = expression.includes(",") ? expression.split(",")[0] : "x";
      const vExpr = expression.includes(",") ? expression.split(",")[1] : "y";
      return [
        buildVectorFieldTrace(
          uExpr,
          vExpr,
          variables,
          range.xMin,
          range.xMax,
          -10,
          10,
          color,
          name,
        ),
      ];

    case "waveform":
      // Generate a waveform from a sum of sinusoids
      const freqs = [1, 2, 4];
      const amps = [1, 0.5, 0.25];
      const phases = [0, Math.PI / 2, 0];
      return [
        buildWaveformTrace(
          freqs,
          amps,
          phases,
          { min: 0, max: 2 * Math.PI },
          200,
          color,
          name,
        ),
      ];

    case "fourier":
      // Generate a sample signal and compute its spectrum
      const sampleSignal: number[] = [];
      for (let i = 0; i < 1024; i++) {
        sampleSignal.push(
          Math.sin((2 * Math.PI * 50 * i) / 1024) +
            0.5 * Math.sin((2 * Math.PI * 120 * i) / 1024),
        );
      }
      const { frequencies, magnitudes } = computeFFT(sampleSignal, 1024);
      return [buildFourierSpectrumTrace(frequencies, magnitudes, color, name)];

    case "complexplane":
      return [
        buildComplexPlaneTrace(
          expression,
          variables,
          { reMin: -3, reMax: 3, imMin: -3, imMax: 3 },
          "magnitude",
        ),
      ];

    default:
      return [
        buildCartesianTrace(
          expression,
          variables,
          range,
          color,
          name,
          "lines",
          "linear",
        ),
      ];
  }
}
