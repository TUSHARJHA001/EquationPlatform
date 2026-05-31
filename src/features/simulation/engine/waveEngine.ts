/**
 * Wave Simulation Engine
 * Canvas-based real-time wave animation system.
 * Handles: sine waves, harmonics, superposition, interference, standing waves.
 */

export interface WaveComponent {
  id: string;
  amplitude: number;    // A
  frequency: number;    // Hz
  phase: number;        // radians
  damping: number;      // 0–1 (0 = no damping)
  enabled: boolean;
}

export interface WaveSimConfig {
  components: WaveComponent[];
  timeScale: number;    // speed multiplier
  showComponents: boolean;
  showEnvelope: boolean;
  xRange: [number, number]; // visible x in seconds
  yRange: [number, number];
  showGrid: boolean;
}

export interface WaveSimState {
  time: number;          // current simulation time
  isRunning: boolean;
  config: WaveSimConfig;
}

export function defaultWaveComponent(id: string): WaveComponent {
  return { id, amplitude: 1, frequency: 1, phase: 0, damping: 0, enabled: true };
}

export function defaultWaveConfig(): WaveSimConfig {
  return {
    components: [
      { id: "w1", amplitude: 1, frequency: 1, phase: 0, damping: 0, enabled: true },
      { id: "w2", amplitude: 0.5, frequency: 3, phase: 0, damping: 0, enabled: true },
    ],
    timeScale: 1,
    showComponents: true,
    showEnvelope: false,
    xRange: [0, 4 * Math.PI],
    yRange: [-2.5, 2.5],
    showGrid: true,
  };
}

/**
 * Evaluate the superposed wave value at position x and time t.
 */
export function evaluateWave(components: WaveComponent[], x: number, t: number): number {
  let sum = 0;
  for (const c of components) {
    if (!c.enabled) continue;
    const env = c.damping > 0 ? Math.exp(-c.damping * x) : 1;
    sum += env * c.amplitude * Math.sin(2 * Math.PI * c.frequency * (x - t) + c.phase);
  }
  return sum;
}

/**
 * Evaluate a single component at x, t.
 */
export function evaluateComponent(c: WaveComponent, x: number, t: number): number {
  if (!c.enabled) return 0;
  const env = c.damping > 0 ? Math.exp(-c.damping * x) : 1;
  return env * c.amplitude * Math.sin(2 * Math.PI * c.frequency * (x - t) + c.phase);
}

/**
 * Draw a wave simulation frame to a canvas context.
 */
export function drawWaveFrame(
  ctx: CanvasRenderingContext2D,
  config: WaveSimConfig,
  time: number,
  width: number,
  height: number,
): void {
  const { components, showComponents, showGrid, xRange, yRange } = config;
  const [xMin, xMax] = xRange;
  const [yMin, yMax] = yRange;

  // Clear
  ctx.clearRect(0, 0, width, height);

  // Map helpers
  const toPixelX = (x: number) => ((x - xMin) / (xMax - xMin)) * width;
  const toPixelY = (y: number) => ((yMax - y) / (yMax - yMin)) * height;

  // Background gradient
  const bg = ctx.createLinearGradient(0, 0, 0, height);
  bg.addColorStop(0, "rgba(13, 17, 23, 0.95)");
  bg.addColorStop(1, "rgba(10, 14, 20, 0.98)");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Grid
  if (showGrid) {
    ctx.strokeStyle = "rgba(255, 255, 255, 0.04)";
    ctx.lineWidth = 1;
    const xGridCount = 8;
    const yGridCount = 6;
    for (let i = 0; i <= xGridCount; i++) {
      const x = xMin + (i / xGridCount) * (xMax - xMin);
      const px = toPixelX(x);
      ctx.beginPath();
      ctx.moveTo(px, 0);
      ctx.lineTo(px, height);
      ctx.stroke();
    }
    for (let i = 0; i <= yGridCount; i++) {
      const y = yMin + (i / yGridCount) * (yMax - yMin);
      const py = toPixelY(y);
      ctx.beginPath();
      ctx.moveTo(0, py);
      ctx.lineTo(width, py);
      ctx.stroke();
    }
  }

  // Zero line
  ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
  ctx.lineWidth = 1.5;
  ctx.setLineDash([4, 6]);
  const py0 = toPixelY(0);
  ctx.beginPath();
  ctx.moveTo(0, py0);
  ctx.lineTo(width, py0);
  ctx.stroke();
  ctx.setLineDash([]);

  const SAMPLES = Math.max(width * 2, 800);
  const COMPONENT_COLORS = ["#818cf8", "#34d399", "#fbbf24", "#f87171", "#a78bfa", "#fb923c"];

  // Draw individual components
  if (showComponents) {
    components.forEach((comp, idx) => {
      if (!comp.enabled) return;
      ctx.strokeStyle = COMPONENT_COLORS[idx % COMPONENT_COLORS.length] + "70";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      let first = true;
      for (let i = 0; i <= SAMPLES; i++) {
        const x = xMin + (i / SAMPLES) * (xMax - xMin);
        const y = evaluateComponent(comp, x, time);
        const px = toPixelX(x);
        const py = toPixelY(y);
        if (first) { ctx.moveTo(px, py); first = false; }
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    });
  }

  // Draw superposed wave with cyan glow
  const gradient = ctx.createLinearGradient(0, 0, width, 0);
  gradient.addColorStop(0, "#22d3ee");
  gradient.addColorStop(0.5, "#38e8ff");
  gradient.addColorStop(1, "#22d3ee");

  // Glow pass
  ctx.shadowColor = "#22d3ee";
  ctx.shadowBlur = 12;
  ctx.strokeStyle = "rgba(34, 211, 238, 0.4)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  let first = true;
  for (let i = 0; i <= SAMPLES; i++) {
    const x = xMin + (i / SAMPLES) * (xMax - xMin);
    const y = evaluateWave(components, x, time);
    const px = toPixelX(x);
    const py = toPixelY(y);
    if (first) { ctx.moveTo(px, py); first = false; }
    else ctx.lineTo(px, py);
  }
  ctx.stroke();

  // Main pass
  ctx.shadowBlur = 0;
  ctx.strokeStyle = gradient;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  first = true;
  for (let i = 0; i <= SAMPLES; i++) {
    const x = xMin + (i / SAMPLES) * (xMax - xMin);
    const y = evaluateWave(components, x, time);
    const px = toPixelX(x);
    const py = toPixelY(y);
    if (first) { ctx.moveTo(px, py); first = false; }
    else ctx.lineTo(px, py);
  }
  ctx.stroke();

  // Axis labels
  ctx.font = "11px 'DM Mono', monospace";
  ctx.fillStyle = "rgba(136, 151, 166, 0.7)";
  ctx.textAlign = "left";
  ctx.fillText(`t = ${time.toFixed(2)}s`, 12, 22);
}
