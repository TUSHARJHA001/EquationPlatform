import React, { useEffect, useRef, useMemo } from 'react';
import Plotly from 'plotly.js-dist-min';
import { getGraphTheme } from '../visualization/graphTheme';
import type { SimulationModel, SimulationResult, PlotlyTrace } from '../../types';

const FONT = 'Inter, JetBrains Mono, ui-sans-serif, sans-serif';

interface Props {
  model: SimulationModel;
  result: SimulationResult | null;
}

function buildTraces(model: SimulationModel, result: SimulationResult | null): PlotlyTrace[] {
  if (!result || result.data.length === 0) return [];
  const { chartConfig, equations } = model;
  const xLabel = chartConfig.xAxis.label;

  return equations
    .filter(eq => chartConfig.yAxes.includes(eq.outputName))
    .map(eq => {
      const x = result.data.map(row => row[xLabel] ?? 0);
      const y = result.data.map(row => row[eq.outputName] ?? 0);

      const base: PlotlyTrace = {
        type: 'scatter',
        mode: 'lines',
        x, y,
        name: `${eq.outputName}${eq.unit ? ` (${eq.unit})` : ''}`,
        line: { color: eq.color, width: 2.5, shape: 'spline' },
        marker: { color: eq.color, size: 4 },
        hovertemplate: `<b>${eq.outputName}</b><br>${xLabel}: %{x:.4g}<br>Value: %{y:.4g} ${eq.unit}<extra></extra>`,
      };

      if (chartConfig.type === 'area') {
        return { ...base, type: 'scatter', mode: 'lines', fill: 'tozeroy', fillcolor: eq.color + '1a' };
      }
      if (chartConfig.type === 'bar') {
        return { ...base, type: 'bar', marker: { color: eq.color, opacity: 0.8 } };
      }
      if (chartConfig.type === 'scatter') {
        return { ...base, type: 'scatter', mode: 'markers' };
      }
      return { ...base, type: 'scatter', mode: 'lines' };
    });
}

export function SimulationChart({ model, result }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const init = useRef(false);
  const theme = getGraphTheme();

  const traces = useMemo(() => buildTraces(model, result), [model, result]);

  const layout = useMemo<Partial<Plotly.Layout>>(() => ({
    paper_bgcolor: 'transparent',
    plot_bgcolor: 'transparent',
    font: { family: FONT, size: 11, color: theme.textColor },
    showlegend: true,
    legend: {
      font: { size: 10, color: theme.textColor },
      bgcolor: 'rgba(13,17,23,0.85)',
      bordercolor: 'rgba(255,255,255,0.06)',
      borderwidth: 1,
      x: 1, xanchor: 'right', y: 1,
    },
    hovermode: 'closest',
    autosize: true,
    margin: { l: 50, r: 20, t: 24, b: 50 },
    xaxis: {
      title: { text: model.chartConfig.xAxis.label, font: { size: 11, color: theme.tickColor } },
      gridcolor: theme.gridColor, gridwidth: 1,
      zeroline: true, zerolinecolor: theme.zeroLineColor, zerolinewidth: 1,
      tickfont: { size: 10, color: theme.tickColor, family: FONT },
      linecolor: 'rgba(255,255,255,0.06)', tickformat: 'g',
    },
    yaxis: {
      gridcolor: theme.gridColor, gridwidth: 1,
      zeroline: true, zerolinecolor: theme.zeroLineColor, zerolinewidth: 1,
      tickfont: { size: 10, color: theme.tickColor, family: FONT },
      linecolor: 'rgba(255,255,255,0.06)', tickformat: 'g',
    },
  }), [model.chartConfig.xAxis.label, theme]);

  const config = useMemo<Partial<Plotly.Config>>(() => ({
    responsive: true, displaylogo: false,
    modeBarButtonsToRemove: ['select2d', 'lasso2d'],
    doubleClick: 'reset',
    toImageButtonOptions: { format: 'png', filename: model.name, scale: 2 },
  }), [model.name]);

  useEffect(() => {
    if (!ref.current) return;
    Plotly.newPlot(ref.current, traces as any, layout, config);
    init.current = true;
    return () => { if (ref.current) { Plotly.purge(ref.current); init.current = false; } };
  }, []);

  useEffect(() => {
    if (!ref.current || !init.current) return;
    Plotly.react(ref.current, traces as any, layout, config);
  }, [traces, layout, config]);

  return (
    <div ref={ref} className="w-full h-full" style={{ minHeight: '280px' }} />
  );
}
