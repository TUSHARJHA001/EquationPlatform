import type { GraphType as GraphTypeId } from "../../types";

export interface GraphTypeMetadata {
  id: GraphTypeId;
  label: string;
  description: string;
  icon: string;
  dimension: "2d" | "3d";
  category: "core" | "multivariable" | "3d" | "physics" | "advanced";
  supportsVariables: boolean;
  needsTwoEquations: boolean;
  plotlyType: string;
}

export const GRAPH_TYPES: GraphTypeMetadata[] = [
  // Core Mathematics
  {
    id: "cartesian",
    label: "Cartesian",
    description: "Standard y = f(x) function plot",
    icon: "📈",
    dimension: "2d",
    category: "core",
    supportsVariables: true,
    needsTwoEquations: false,
    plotlyType: "scatter",
  },
  {
    id: "parametric",
    label: "Parametric",
    description: "x(t) and y(t) over parameter t",
    icon: "🔄",
    dimension: "2d",
    category: "core",
    supportsVariables: true,
    needsTwoEquations: true,
    plotlyType: "scatter",
  },
  {
    id: "polar",
    label: "Polar",
    description: "r = f(θ) in polar coordinates",
    icon: "◎",
    dimension: "2d",
    category: "core",
    supportsVariables: true,
    needsTwoEquations: false,
    plotlyType: "scatterpolar",
  },

  // Multivariable / Calculus
  {
    id: "contour",
    label: "Contour Plot",
    description: "Level curves of z = f(x,y)",
    icon: "🗺️",
    dimension: "2d",
    category: "multivariable",
    supportsVariables: true,
    needsTwoEquations: false,
    plotlyType: "contour",
  },
  {
    id: "heatmap",
    label: "Heatmap",
    description: "Color-coded intensity of z = f(x,y)",
    icon: "🔥",
    dimension: "2d",
    category: "multivariable",
    supportsVariables: true,
    needsTwoEquations: false,
    plotlyType: "heatmap",
  },
  {
    id: "vectorfield",
    label: "Vector Field",
    description: "F(x,y) = (u,v) direction field",
    icon: "➡️",
    dimension: "2d",
    category: "multivariable",
    supportsVariables: true,
    needsTwoEquations: true,
    plotlyType: "cone",
  },

  // 3D Visualization
  {
    id: "surface3d",
    label: "3D Surface",
    description: "Surface plot of z = f(x,y)",
    icon: "🏔️",
    dimension: "3d",
    category: "3d",
    supportsVariables: true,
    needsTwoEquations: false,
    plotlyType: "surface",
  },
  {
    id: "scatter3d",
    label: "3D Scatter",
    description: "3D parametric scatter plot",
    icon: "✨",
    dimension: "3d",
    category: "3d",
    supportsVariables: true,
    needsTwoEquations: true,
    plotlyType: "scatter3d",
  },
  {
    id: "mesh3d",
    label: "3D Mesh",
    description: "3D geometric mesh visualization",
    icon: "🔷",
    dimension: "3d",
    category: "3d",
    supportsVariables: false,
    needsTwoEquations: false,
    plotlyType: "mesh3d",
  },
  {
    id: "isosurface",
    label: "Isosurface",
    description: "3D surfaces of constant value",
    icon: "🧊",
    dimension: "3d",
    category: "3d",
    supportsVariables: true,
    needsTwoEquations: false,
    plotlyType: "isosurface",
  },

  // Physics / Engineering
  {
    id: "waveform",
    label: "Waveform",
    description: "Oscillation and wave visualization",
    icon: "🌊",
    dimension: "2d",
    category: "physics",
    supportsVariables: true,
    needsTwoEquations: false,
    plotlyType: "scatter",
  },
  {
    id: "fourier",
    label: "Fourier Spectrum",
    description: "Frequency domain analysis",
    icon: "📊",
    dimension: "2d",
    category: "physics",
    supportsVariables: false,
    needsTwoEquations: false,
    plotlyType: "bar",
  },
  {
    id: "streamtube",
    label: "Streamtube",
    description: "3D flow field visualization",
    icon: "🌪️",
    dimension: "3d",
    category: "physics",
    supportsVariables: true,
    needsTwoEquations: true,
    plotlyType: "streamtube",
  },

  // Advanced Mathematics
  {
    id: "complexplane",
    label: "Complex Plane",
    description: "Complex function f(z) visualization",
    icon: "🧮",
    dimension: "2d",
    category: "advanced",
    supportsVariables: false,
    needsTwoEquations: false,
    plotlyType: "heatmap",
  },
];

// Legacy compatibility - preserve existing graph type IDs
export const LEGACY_GRAPH_TYPES = [
  "cartesian",
  "scatter",
  "multi",
  "smooth",
  "parametric",
  "polar",
  "slopefield",
  "step",
  "histogram",
  "comparison",
];

export const GRAPH_TYPE_MAP = Object.fromEntries(
  GRAPH_TYPES.map((g) => [g.id, g]),
);
