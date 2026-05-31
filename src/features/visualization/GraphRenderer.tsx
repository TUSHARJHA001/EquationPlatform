import React, { useEffect, useRef, useMemo } from 'react';
import Plotly from 'plotly.js-dist-min';
import { useEquationStore } from '../equations/equationStore';
import { useGraphStore } from './graphStore';
import { buildTraces } from './graphEngine';
import { getGraphTheme } from './graphTheme';

const FONT = 'Inter, JetBrains Mono, ui-sans-serif, sans-serif';

function getLayout(showGrid: boolean, showZeroLines: boolean, graphType: string, dimension: '2d' | '3d'): Partial<Plotly.Layout> {
  const t = getGraphTheme();
  const base: Partial<Plotly.Layout> = {
    paper_bgcolor: 'transparent', plot_bgcolor: 'transparent',
    font: { family: FONT, size: 11, color: t.textColor },
    showlegend: true,
    legend: { font: { size: 10, color: t.textColor }, bgcolor: 'rgba(13,17,23,0.85)', bordercolor: 'rgba(255,255,255,0.06)', borderwidth: 1, x: 1, xanchor: 'right', y: 1 },
    hovermode: 'closest', autosize: true, margin: { l: 44, r: 16, t: 32, b: 44 },
  };
  if (dimension === '3d') {
    return { ...base, scene: { bgcolor: 'transparent', xaxis: { title: 'x', color: t.textColor, gridcolor: showGrid ? t.gridColor : 'transparent', linecolor: t.axisColor, tickfont: { color: t.tickColor } }, yaxis: { title: 'y', color: t.textColor, gridcolor: showGrid ? t.gridColor : 'transparent', linecolor: t.axisColor, tickfont: { color: t.tickColor } }, zaxis: { title: 'z', color: t.textColor, gridcolor: showGrid ? t.gridColor : 'transparent', linecolor: t.axisColor, tickfont: { color: t.tickColor } }, camera: { eye: { x: 1.5, y: 1.5, z: 1.5 } } } };
  }
  if (graphType === 'polar') {
    return { ...base, polar: { bgcolor: 'transparent', radialaxis: { gridcolor: t.gridColor, linecolor: t.axisColor, tickfont: { color: t.tickColor } }, angularaxis: { gridcolor: t.gridColor, linecolor: t.axisColor, tickfont: { color: t.tickColor } } } };
  }
  return { ...base, xaxis: { gridcolor: showGrid ? t.gridColor : 'transparent', gridwidth: 1, zeroline: showZeroLines, zerolinecolor: t.zeroLineColor, zerolinewidth: 1.5, tickfont: { family: FONT, size: 10, color: t.tickColor }, linecolor: 'rgba(255,255,255,0.06)', tickformat: 'g', title: { text: 'x', font: { color: t.tickColor, size: 11 } } }, yaxis: { gridcolor: showGrid ? t.gridColor : 'transparent', gridwidth: 1, zeroline: showZeroLines, zerolinecolor: t.zeroLineColor, zerolinewidth: 1.5, tickfont: { family: FONT, size: 10, color: t.tickColor }, linecolor: 'rgba(255,255,255,0.06)', tickformat: 'g', title: { text: 'y', font: { color: t.tickColor, size: 11 } } } };
}

const CONFIG: Partial<Plotly.Config> = { responsive: true, displaylogo: false, modeBarButtonsToRemove: ['select2d', 'lasso2d'], doubleClick: 'reset', toImageButtonOptions: { format: 'png', filename: 'equation_plot', scale: 2 } };

export function GraphRenderer() {
  const ref = useRef<HTMLDivElement>(null);
  const init = useRef(false);
  const { activeExpression, activeVariables, activeColor, activeIsValid } = useEquationStore();
  const { graphType, range, showGrid, showZeroLines } = useGraphStore();

  const dimension = useMemo((): '2d' | '3d' => ['surface3d','scatter3d','mesh3d','isosurface','streamtube'].includes(graphType) ? '3d' : '2d', [graphType]);

  const traces = useMemo(() => {
    if (!activeIsValid || !activeExpression) return [];
    return buildTraces(activeExpression, activeVariables as any, graphType, range, activeColor, 'f(x)');
  }, [activeExpression, activeVariables, graphType, range, activeColor, activeIsValid]);

  const layout = useMemo(() => getLayout(showGrid, showZeroLines, graphType, dimension), [showGrid, showZeroLines, graphType, dimension]);

  useEffect(() => {
    if (!ref.current) return;
    Plotly.newPlot(ref.current, traces as any, layout, CONFIG);
    init.current = true;
    return () => { if (ref.current) { Plotly.purge(ref.current); init.current = false; } };
  }, []);

  useEffect(() => {
    if (!ref.current || !init.current) return;
    Plotly.react(ref.current, traces as any, layout, CONFIG);
  }, [traces, layout]);

  return (
    <div className="relative w-full h-full">
      <div ref={ref} className="w-full h-full" style={{ minHeight: dimension === '3d' ? '480px' : '300px' }} />
      {!activeIsValid && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none backdrop-blur-[2px]">
          <div className="px-5 py-3 rounded-2xl border" style={{ background: 'var(--red-dim)', borderColor: 'rgba(248,113,113,0.25)' }}>
            <p className="text-sm font-medium" style={{ color: 'var(--red)' }}>Fix equation to render graph</p>
          </div>
        </div>
      )}
    </div>
  );
}
