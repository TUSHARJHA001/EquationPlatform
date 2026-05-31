export interface Variable {
  id: string;
  name: string; // short symbol (x, k, mu)
  label: string; // display label (Spring Constant)
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  isLocked?: boolean;
  randomMin?: number;
  randomMax?: number;
}

// ---- Equations -------------------------------------------------------

export interface Equation {
  id: string;
  expression: string;
  outputName: string;
  unit: string;
  color: string;
}

// ---- Models

export type ChartType = "line" | "area" | "bar" | "scatter" | "pie";

export interface SimulationModel {
  id: string;
  name: string;
  description: string;
  variables: Variable[];
  equations: Equation[];
  chartConfig: {
    type: ChartType;
    xAxis: {
      variableId: string;
      label: string;
      min?: number;
      max?: number;
      points?: number;
    };
    yAxes: string[]; // output names to plot
  };
  scenarios?: Scenario[];
  presets?: VariablePreset[];
}

// ---- Scenarios / Presets
export interface Scenario {
  id: string;
  name: string;
  modelId?: string;
  variableValues: Record<string, number>;
  chartType?: ChartType;
  xAxisVariableId?: string;
}

export interface VariablePreset {
  id: string;
  name: string;
  variableValues: Record<string, number>;
}

// ---- Simulation Results

export interface SimulationResult {
  data: Record<string, number>[];
  metrics: MetricResult[];
}

export interface MetricResult {
  id: string;
  name: string;
  value: number;
  unit: string;
  color: string;
  error?: string;
}

// ---- Graph (Plotly)

export type GraphType =
  | "cartesian"
  | "scatter"
  | "smooth"
  | "step"
  | "polar"
  | "parametric"
  | "slopefield"
  | "histogram"
  | "comparison"
  | "contour"
  | "heatmap"
  | "vectorfield"
  | "surface3d"
  | "scatter3d"
  | "mesh3d"
  | "waveform"
  | "fourier"
  | "complexplane"
  | "multi"
  | "isosurface"
  | "streamtube";

export interface GraphRange {
  xMin: number;
  xMax: number;
  yMin?: number;
  yMax?: number;
  resolution: number;
}

export interface PlotlyTrace {
  x?: number[];
  y?: number[];
  z?: number[] | number[][];
  i?: number[];
  j?: number[];
  k?: number[];
  type: string;
  mode?: string;
  name?: string;
  line?: {
    color?: string;
    width?: number;
    shape?: "linear" | "spline" | "hv";
    dash?: string;
  };
  marker?: {
    color?: string;
    size?: number;
    opacity?: number;
    colors?: string[];
  };
  fill?: string;
  fillcolor?: string;
  colorscale?: Array<[number, string]>;
  opacity?: number;
  intensity?: number[];
  flatshading?: boolean;
  lighting?: { ambient?: number; diffuse?: number; specular?: number };
  hovertemplate?: string;
  text?: string[];
  hole?: number;
  stackgroup?: string;
  [key: string]: unknown;
}

// ---- App state

export type CenterTab = "simulate" | "workflow" | "compare" | "ai" | "library";
export type SimulateMode = "graph" | "wave";

// ---- History

export interface HistoryEntry {
  id: string;
  name: string;
  model: SimulationModel;
  timestamp: number;
}

// ---- Export

export type ExportFormat = "json" | "csv" | "url";

// ---- Saved equations

export interface SavedEquation {
  id: string;
  name: string;
  raw: string;
  expression: string;
  variables: SimpleVariable[];
  tags: string[];
  createdAt: number;
  usedCount: number;
  color: string;
}

export interface SimpleVariable {
  name: string;
  value: number;
  min: number;
  max: number;
  step: number;
}

// ---- Derived results

export interface DerivedResult {
  label: string;
  value: string;
  unit?: string;
  description?: string;
}
// ---- Parsed equation

export interface ParsedEquation {
  raw: string;
  expression: string;
  variables: string[];
  isValid: boolean;
  error?: string;
}
