import type { PlotlyTrace as PlotTrace } from "../../../types";
import type { Variable } from "../../../types";
import { getGraphTheme } from "../graphTheme";

export function buildWaveformTrace(
  frequencies: number[],
  amplitudes: number[],
  phases: number[],
  timeRange: { min: number; max: number },
  sampleRate: number,
  color: string,
  name: string,
): PlotTrace {
  const theme = getGraphTheme();
  const times: number[] = [];
  const values: number[] = [];
  const step = (timeRange.max - timeRange.min) / sampleRate;

  for (let t = timeRange.min; t <= timeRange.max; t += step) {
    let sum = 0;
    for (let i = 0; i < frequencies.length; i++) {
      sum +=
        amplitudes[i] * Math.sin(2 * Math.PI * frequencies[i] * t + phases[i]);
    }
    times.push(t);
    values.push(sum);
  }

  return {
    x: times,
    y: values,
    type: "scatter",
    mode: "lines",
    name,
    line: { color, width: 2.5 },
    fill: "tozeroy",
    fillcolor: color + "26",
    hovertemplate: `t: %{x:.3f}s<br>amplitude: %{y:.3f}<extra></extra>`,
  };
}
