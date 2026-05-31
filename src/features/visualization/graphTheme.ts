export type PlotlyColorscale = Array<[number, string]>;

export interface GraphTheme {
  paperBg: string; plotBg: string;
  gridColor: string; axisColor: string; tickColor: string; zeroLineColor: string;
  fontFamily: string; fontSize: number; textColor: string;
  colorPalette: string[];
  surfaceColorscale: PlotlyColorscale;
  contourColorscale: PlotlyColorscale;
  heatmapColorscale: PlotlyColorscale;
  surfaceOpacity: number; meshOpacity: number; vectorOpacity: number;
  lineWidth: number; markerSize: number;
}

function cssVar(name: string, fallback: string): string {
  if (typeof window === 'undefined') return fallback;
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
}

export function getGraphTheme(): GraphTheme {
  return {
    paperBg: 'transparent', plotBg: 'transparent',
    gridColor: cssVar('--graph-grid', 'rgba(255,255,255,0.038)'),
    axisColor: cssVar('--graph-axis', 'rgba(255,255,255,0.085)'),
    tickColor: cssVar('--graph-tick', '#5a7080'),
    zeroLineColor: cssVar('--graph-zero', 'rgba(255,255,255,0.07)'),
    fontFamily: 'Inter, JetBrains Mono, ui-sans-serif, system-ui, sans-serif',
    fontSize: 11,
    textColor: cssVar('--text-muted', '#7a8fa0'),
    colorPalette: ['#22d3ee','#818cf8','#34d399','#fbbf24','#f87171','#a78bfa','#38bdf8','#fb923c'],
    surfaceColorscale: [[0,'#0c1a2e'],[0.25,'#0e4f6b'],[0.5,'#0891b2'],[0.75,'#22d3ee'],[1,'#a5f3fc']],
    contourColorscale: [[0,'#0c1a2e'],[0.5,'#0891b2'],[1,'#22d3ee']],
    heatmapColorscale: [[0,'#0d1117'],[0.35,'#0e4f6b'],[0.7,'#0891b2'],[1,'#a5f3fc']],
    surfaceOpacity: 0.88, meshOpacity: 0.75, vectorOpacity: 0.9,
    lineWidth: 2.5, markerSize: 5,
  };
}

export const COLORMAPS = {
  cyan:   [[0,'#0d1117'],[0.4,'#0891b2'],[0.75,'#22d3ee'],[1,'#a5f3fc']] as PlotlyColorscale,
  violet: [[0,'#0d1117'],[0.35,'#4338ca'],[0.7,'#818cf8'],[1,'#c4b5fd']] as PlotlyColorscale,
  viridis:[[0,'#440154'],[0.25,'#3b528b'],[0.5,'#21918c'],[0.75,'#5ec962'],[1,'#fde725']] as PlotlyColorscale,
  thermal:[[0,'#0d1117'],[0.25,'#1e3a5f'],[0.5,'#0891b2'],[0.75,'#22d3ee'],[1,'#fde68a']] as PlotlyColorscale,
} as const;
