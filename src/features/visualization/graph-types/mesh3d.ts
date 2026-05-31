import type { PlotlyTrace as PlotTrace } from "../../../types";
import type { Variable } from "../../../types";
import { getGraphTheme } from "../graphTheme";

export function buildMesh3DTrace(
  vertices: { x: number[]; y: number[]; z: number[] },
  faces: { i: number[]; j: number[]; k: number[] },
  color: string,
  name: string,
  intensity?: number[],
): PlotTrace {
  const theme = getGraphTheme();

  return {
    x: vertices.x,
    y: vertices.y,
    z: vertices.z,
    i: faces.i,
    j: faces.j,
    k: faces.k,
    type: "mesh3d",
    name,
    color: intensity ? undefined : color,
    intensity,
    colorscale: intensity ? theme.surfaceColorscale : undefined,
    opacity: theme.meshOpacity,
    flatshading: true,
    lighting: {
      ambient: 0.5,
      diffuse: 0.7,
      specular: 0.3,
    },
    hovertemplate: `x: %{x:.3f}<br>y: %{y:.3f}<br>z: %{z:.3f}<extra></extra>`,
  } as any;
}

// Generate a torus mesh (example geometry)
export function generateTorusMesh(
  R: number = 2,
  r: number = 0.8,
  radialSegments: number = 30,
  tubularSegments: number = 30,
): {
  vertices: { x: number[]; y: number[]; z: number[] };
  faces: { i: number[]; j: number[]; k: number[] };
} {
  const vertices: {
    x: number[];
    y: number[];
    z: number[];
  } = {
    x: [],
    y: [],
    z: [],
  };

  const faces: {
    i: number[];
    j: number[];
    k: number[];
  } = {
    i: [],
    j: [],
    k: [],
  };

  for (let i = 0; i <= radialSegments; i++) {
    const u = (i / radialSegments) * Math.PI * 2;
    const cu = Math.cos(u);
    const su = Math.sin(u);

    for (let j = 0; j <= tubularSegments; j++) {
      const v = (j / tubularSegments) * Math.PI * 2;
      const cv = Math.cos(v);
      const sv = Math.sin(v);

      const x = (R + r * cv) * cu;
      const y = (R + r * cv) * su;
      const z = r * sv;

      vertices.x.push(x);
      vertices.y.push(y);
      vertices.z.push(z);
    }
  }

  for (let i = 0; i < radialSegments; i++) {
    for (let j = 0; j < tubularSegments; j++) {
      const a = i * (tubularSegments + 1) + j;
      const b = i * (tubularSegments + 1) + j + 1;
      const c = (i + 1) * (tubularSegments + 1) + j;
      const d = (i + 1) * (tubularSegments + 1) + j + 1;

      faces.i.push(a, a, c);
      faces.j.push(b, c, d);
      faces.k.push(c, d, b);
    }
  }

  return { vertices, faces };
}
