import type { PlotlyTrace as PlotTrace } from "../../../types";

export function buildFourierSpectrumTrace(
  frequencies: number[],
  magnitudes: number[],
  color: string,
  name: string,
): PlotTrace {
  return {
    x: frequencies,
    y: magnitudes,
    type: "bar",
    name,
    marker: { color, opacity: 0.8 },
    hovertemplate: `frequency: %{x:.3f} Hz<br>magnitude: %{y:.3f}<extra></extra>`,
  } as any;
}

export function computeFFT(
  signal: number[],
  sampleRate: number,
): { frequencies: number[]; magnitudes: number[] } {
  const n = signal.length;
  const frequencies: number[] = [];
  const magnitudes: number[] = [];

  // Simple DFT for demonstration (production would use proper FFT)
  for (let k = 0; k < n / 2; k++) {
    let real = 0;
    let imag = 0;
    for (let i = 0; i < n; i++) {
      const angle = (2 * Math.PI * k * i) / n;
      real += signal[i] * Math.cos(angle);
      imag -= signal[i] * Math.sin(angle);
    }
    const magnitude = Math.sqrt(real * real + imag * imag) / n;
    const frequency = (k * sampleRate) / n;

    if (magnitude > 0.001) {
      frequencies.push(frequency);
      magnitudes.push(magnitude);
    }
  }

  return { frequencies, magnitudes };
}
