import React, { useRef, useEffect, useCallback } from 'react';
import { motion } from 'motion/react';
import { Play, Pause, RotateCcw, Plus, Minus, Zap } from 'lucide-react';
import { drawWaveFrame, type WaveComponent } from './engine/waveEngine';
import { useWaveStore } from './models/waveStore';

const COLORS = ['#818cf8','#34d399','#fbbf24','#f87171','#a78bfa','#fb923c'];

function WaveRow({ comp, index, onUpdate, onRemove, canRemove }: {
  comp: WaveComponent; index: number;
  onUpdate: (id: string, p: Partial<WaveComponent>) => void;
  onRemove: (id: string) => void; canRemove: boolean;
}) {
  const color = COLORS[index % COLORS.length];
  type NKey = 'amplitude' | 'frequency' | 'phase';
  const fields: { label: string; key: NKey; min: number; max: number; step: number }[] = [
    { label: 'Amp', key: 'amplitude', min: 0, max: 3, step: 0.05 },
    { label: 'Freq', key: 'frequency', min: 0.1, max: 10, step: 0.1 },
    { label: 'Phase', key: 'phase', min: 0, max: 6.28, step: 0.1 },
  ];
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="surface-subtle p-3 space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full" style={{ background: color, boxShadow: `0 0 6px ${color}60` }} />
          <span className="text-xs font-mono" style={{ color: 'var(--text-secondary)' }}>Wave {index + 1}</span>
        </div>
        <div className="flex items-center gap-1">
          <button onClick={() => onUpdate(comp.id, { enabled: !comp.enabled })} className="text-[10px] px-2 py-0.5 rounded-md border transition-all" style={comp.enabled ? { borderColor: `${color}40`, color, background: `${color}12` } : { borderColor: 'var(--border)', color: 'var(--text-dim)', background: 'var(--bg-surface)' }}>
            {comp.enabled ? 'on' : 'off'}
          </button>
          {canRemove && <button onClick={() => onRemove(comp.id)} className="btn-icon w-6 h-6"><Minus size={11} /></button>}
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {fields.map(f => {
          const pct = ((comp[f.key] - f.min) / (f.max - f.min)) * 100;
          return (
            <div key={f.key} className="space-y-1">
              <label className="text-[10px] font-mono" style={{ color: 'var(--text-dim)' }}>{f.label}</label>
              <div className="slider-track"><div className="slider-fill" style={{ width: `${pct}%`, background: color }} /><input type="range" className="slider" min={f.min} max={f.max} step={f.step} value={comp[f.key]} onChange={e => onUpdate(comp.id, { [f.key]: parseFloat(e.target.value) })} /></div>
              <span className="text-[10px] font-mono block text-right" style={{ color: 'var(--text-dim)' }}>{(comp[f.key] as number).toFixed(2)}</span>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}

export function WaveSimulator() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number | null>(null);
  const lastRef = useRef<number | null>(null);
  const { time, isRunning, config, setRunning, tickTime, resetTime, updateConfig, updateComponent, addComponent, removeComponent } = useWaveStore();

  const renderFrame = useCallback((ts: number) => {
    if (lastRef.current === null) lastRef.current = ts;
    const dt = Math.min((ts - lastRef.current) / 1000, 0.05);
    lastRef.current = ts;
    tickTime(dt);
    const c = canvasRef.current;
    if (c) {
      const ctx = c.getContext('2d');
      if (ctx) {
        const rect = c.getBoundingClientRect();
        if (rect.width > 0) {
          c.width = rect.width * devicePixelRatio; c.height = rect.height * devicePixelRatio;
          ctx.scale(devicePixelRatio, devicePixelRatio);
          drawWaveFrame(ctx, useWaveStore.getState().config, useWaveStore.getState().time, rect.width, rect.height);
        }
      }
    }
    rafRef.current = requestAnimationFrame(renderFrame);
  }, [tickTime]);

  const renderStatic = useCallback(() => {
    const c = canvasRef.current; if (!c) return;
    const ctx = c.getContext('2d'); if (!ctx) return;
    const rect = c.getBoundingClientRect(); if (rect.width === 0) return;
    c.width = rect.width * devicePixelRatio; c.height = rect.height * devicePixelRatio;
    ctx.scale(devicePixelRatio, devicePixelRatio);
    drawWaveFrame(ctx, config, time, rect.width, rect.height);
  }, [config, time]);

  useEffect(() => {
    if (isRunning) { lastRef.current = null; rafRef.current = requestAnimationFrame(renderFrame); }
    else { if (rafRef.current) { cancelAnimationFrame(rafRef.current); rafRef.current = null; } renderStatic(); }
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [isRunning, renderFrame, renderStatic]);

  useEffect(() => { if (!isRunning) renderStatic(); }, [config, time, isRunning, renderStatic]);

  const speedPct = ((config.timeScale - 0.1) / 3.9) * 100;

  return (
    <div className="flex flex-col h-full gap-3">
      <div className="graph-container rounded-2xl overflow-hidden flex-1 min-h-[240px] relative">
        <canvas ref={canvasRef} className="sim-canvas" style={{ width: '100%', height: '100%', minHeight: '240px', display: 'block' }} />
        <div className="absolute top-3 right-3"><div className={`sim-badge ${isRunning ? 'running' : ''}`}><Zap size={9} />{isRunning ? 'Live' : 'Paused'}</div></div>
      </div>
      <div className="wave-controls rounded-xl">
        <button onClick={() => setRunning(!isRunning)} className="btn-primary flex items-center gap-1.5 px-4 py-2 text-xs">{isRunning ? <Pause size={13} /> : <Play size={13} />}{isRunning ? 'Pause' : 'Play'}</button>
        <button onClick={resetTime} className="btn-secondary flex items-center gap-1.5 px-3 py-2 text-xs"><RotateCcw size={12} />Reset</button>
        <div className="flex-1" />
        <label className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
          Speed
          <div className="slider-track w-20"><div className="slider-fill" style={{ width: `${speedPct}%` }} /><input type="range" className="slider" min={0.1} max={4} step={0.1} value={config.timeScale} onChange={e => updateConfig({ timeScale: parseFloat(e.target.value) })} /></div>
          <span className="font-mono w-8 text-[10px]" style={{ color: 'var(--text-dim)' }}>{config.timeScale.toFixed(1)}×</span>
        </label>
        <label className="flex items-center gap-1.5 text-xs cursor-pointer select-none" style={{ color: 'var(--text-secondary)' }}>
          <input type="checkbox" checked={config.showComponents} onChange={e => updateConfig({ showComponents: e.target.checked })} className="w-3.5 h-3.5 rounded" />
          Components
        </label>
      </div>
      <div className="space-y-2">
        {config.components.map((c, i) => (
          <WaveRow key={c.id} comp={c} index={i} onUpdate={updateComponent} onRemove={removeComponent} canRemove={config.components.length > 1} />
        ))}
        {config.components.length < 5 && (
          <button onClick={addComponent} className="w-full flex items-center justify-center gap-1.5 py-2 text-xs border border-dashed rounded-xl transition-all" style={{ borderColor: 'var(--border)', color: 'var(--text-dim)' }}
            onMouseEnter={e => { (e.target as HTMLElement).style.borderColor = 'var(--border-cyan)'; (e.target as HTMLElement).style.color = 'var(--cyan)'; }}
            onMouseLeave={e => { (e.target as HTMLElement).style.borderColor = 'var(--border)'; (e.target as HTMLElement).style.color = 'var(--text-dim)'; }}>
            <Plus size={12} />Add wave component
          </button>
        )}
      </div>
    </div>
  );
}
