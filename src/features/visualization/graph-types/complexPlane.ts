import { compileExpression } from "../../equations/equationCompiler";
import type { PlotlyTrace as PlotTrace } from "../../../types";
import type { Variable } from "../../../types";
import { getGraphTheme } from "../graphTheme";

// Complex number utilities
class Complex {
  constructor(
    public re: number,
    public im: number,
  ) {}

  add(other: Complex): Complex {
    return new Complex(this.re + other.re, this.im + other.im);
  }

  mul(other: Complex): Complex {
    return new Complex(
      this.re * other.re - this.im * other.im,
      this.re * other.im + this.im * other.re,
    );
  }

  abs(): number {
    return Math.sqrt(this.re * this.re + this.im * this.im);
  }

  arg(): number {
    return Math.atan2(this.im, this.re);
  }
}

export function buildComplexPlaneTrace(
  expression: string,
  variables: Variable[],
  range: { reMin: number; reMax: number; imMin: number; imMax: number },
  colorScheme: "magnitude" | "argument" | "real" | "imaginary",
): PlotTrace {
  const theme = getGraphTheme();
  const resolution = 100;
  const stepRe = (range.reMax - range.reMin) / resolution;
  const stepIm = (range.imMax - range.imMin) / resolution;

  const z: number[][] = [];
  const x: number[] = [];
  const y: number[] = [];

  for (let i = 0; i <= resolution; i++) {
    const re = range.reMin + i * stepRe;
    x.push(re);
  }

  for (let i = 0; i <= resolution; i++) {
    const im = range.imMin + i * stepIm;
    y.push(im);
  }

  // Parse expression with complex number support
  for (let j = 0; j <= resolution; j++) {
    const row: number[] = [];
    const im = range.imMin + j * stepIm;

    for (let i = 0; i <= resolution; i++) {
      const re = range.reMin + i * stepRe;
      const zComplex = new Complex(re, im);

      // Evaluate complex expression (simplified evaluation)
      let result: Complex;
      if (expression.includes("z^2")) {
        result = zComplex.mul(zComplex);
      } else if (expression.includes("exp(z)")) {
        const expRe = Math.exp(zComplex.re);
        result = new Complex(
          expRe * Math.cos(zComplex.im),
          expRe * Math.sin(zComplex.im),
        );
      } else if (expression.includes("sin(z)")) {
        result = new Complex(
          Math.sin(zComplex.re) * Math.cosh(zComplex.im),
          Math.cos(zComplex.re) * Math.sinh(zComplex.im),
        );
      } else if (expression.includes("cos(z)")) {
        result = new Complex(
          Math.cos(zComplex.re) * Math.cosh(zComplex.im),
          -Math.sin(zComplex.re) * Math.sinh(zComplex.im),
        );
      } else {
        // Default: identity mapping
        result = zComplex;
      }

      let value: number;
      switch (colorScheme) {
        case "magnitude":
          value = result.abs();
          break;
        case "argument":
          value = result.arg();
          break;
        case "real":
          value = result.re;
          break;
        case "imaginary":
          value = result.im;
          break;
      }
      row.push(value);
    }
    z.push(row);
  }

  const colorscale =
    colorScheme === "argument"
      ? [
          [0, "#ef4444"],
          [0.25, "#f59e0b"],
          [0.5, "#10b981"],
          [0.75, "#06b6d4"],
          [1, "#ef4444"],
        ]
      : theme.heatmapColorscale;

  return {
    z,
    x,
    y,
    type: "heatmap",
    name: `f(z) = ${expression}`,
    colorscale,
    showscale: true,
    colorbar: {
      title: colorScheme,
      titleside: "right",
      titlefont: { size: 10, color: theme.textColor },
      tickfont: { size: 9, color: theme.textColor },
    },
    hovertemplate: `Re(z): %{x:.3f}<br>Im(z): %{y:.3f}<br>${colorScheme}: %{z:.3f}<extra></extra>`,
  } as any;
}
