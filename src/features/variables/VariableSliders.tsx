import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Settings2, ChevronUp } from 'lucide-react';
import { useEquationStore } from '../equations/equationStore';
import type { SimpleVariable } from '../../types';

function SliderRow({ variable, onValue, onRange }: {
  variable: SimpleVariable;
  onValue: (name: string, v: number) => void;
  onRange: (name: string, min: number, max: number, step: number) => void;
}) {
  const [open, setOpen] = useState(false);
  const [localMin, setLocalMin] = useState(variable.min.toString());
  const [localMax, setLocalMax] = useState(variable.max.toString());
  const [localStep, setLocalStep] = useState(variable.step.toString());
  const pct = ((variable.value - variable.min) / (variable.max - variable.min)) * 100;

  const commit = useCallback(() => {
    const min = parseFloat(localMin), max = parseFloat(localMax), step = parseFloat(localStep);
    if (isFinite(min) && isFinite(max) && isFinite(step) && min < max && step > 0) onRange(variable.name, min, max, step);
  }, [localMin, localMax, localStep, variable.name, onRange]);

  return (
    <motion.div layout className="variable-card">
      <div className="flex items-center justify-between gap-2 relative z-10">
        <div className="flex items-center gap-2 min-w-0">
          <div className="var-name-badge">{variable.name}</div>
          <div>
            <p className="text-[10px]" style={{ color: 'var(--text-dim)' }}>Variable</p>
            <p className="text-sm font-bold font-mono" style={{ color: 'var(--text-primary)' }}>
              {variable.value % 1 === 0 ? variable.value : parseFloat(variable.value.toFixed(4))}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 flex-shrink-0">
          <input type="number" value={variable.value} step={variable.step} min={variable.min} max={variable.max}
            onChange={e => { const v = parseFloat(e.target.value); if (isFinite(v)) onValue(variable.name, Math.min(variable.max, Math.max(variable.min, v))); }}
            className="input-mono w-20 text-right text-xs" />
          <button onClick={() => setOpen(o => !o)} className={`btn-icon ${open ? 'active' : ''}`}>
            {open ? <ChevronUp size={12} /> : <Settings2 size={12} />}
          </button>
        </div>
      </div>

      <div className="mt-2.5 relative z-10">
        <div className="slider-track"><div className="slider-fill" style={{ width: `${Math.max(0, Math.min(100, pct))}%` }} /><input type="range" className="slider" min={variable.min} max={variable.max} step={variable.step} value={variable.value} onChange={e => onValue(variable.name, parseFloat(e.target.value))} /></div>
        <div className="flex justify-between mt-1"><span className="text-[10px] font-mono" style={{ color: 'var(--text-dim)' }}>{variable.min}</span><span className="text-[10px] font-mono" style={{ color: 'var(--text-dim)' }}>{variable.max}</span></div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.18 }} className="overflow-hidden">
            <div className="pt-3 mt-2 border-t grid grid-cols-3 gap-2" style={{ borderColor: 'var(--border)' }}>
              {[{ label: 'Min', val: localMin, set: setLocalMin }, { label: 'Max', val: localMax, set: setLocalMax }, { label: 'Step', val: localStep, set: setLocalStep }].map(f => (
                <div key={f.label} className="space-y-1">
                  <label className="text-[10px] uppercase" style={{ color: 'var(--text-dim)' }}>{f.label}</label>
                  <input type="number" value={f.val} onChange={e => f.set(e.target.value)} onBlur={commit} className="input-mono w-full text-xs" />
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export function VariableSliders() {
  const { activeVariables, updateVariable, setVariableRange } = useEquationStore();

  if (activeVariables.length === 0) {
    return (
      <div className="surface-subtle px-3.5 py-3 text-xs" style={{ color: 'var(--text-dim)' }}>
        No variables detected. Add letters like <span className="font-mono" style={{ color: 'var(--cyan)' }}>a</span>, <span className="font-mono" style={{ color: 'var(--cyan)' }}>b</span>, <span className="font-mono" style={{ color: 'var(--cyan)' }}>c</span> in your equation.
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      {activeVariables.map(v => (
        <SliderRow key={v.name} variable={v} onValue={updateVariable} onRange={setVariableRange} />
      ))}
    </div>
  );
}
