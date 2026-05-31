import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Lock, Unlock, RotateCcw, ChevronDown, ChevronUp } from 'lucide-react';
import type { Variable } from '../../types';

interface Props {
  variable: Variable;
  onChange: (id: string, value: number) => void;
  onMeta?: (id: string, u: Partial<Variable>) => void;
  onLock?: (id: string) => void;
  onRandomize?: (id: string) => void;
}

export function VariableControl({ variable, onChange, onMeta, onLock, onRandomize }: Props) {
  const [expand, setExpand] = useState(false);
  const { id, name, label, value, min, max, step, unit, isLocked } = variable;
  const pct = ((value - min) / (max - min)) * 100;

  return (
    <motion.div
      layout
      className="variable-card"
      whileHover={{ borderColor: 'var(--border-md)' }}
    >
      <div className="flex items-center justify-between gap-2 relative z-10">
        <div className="flex items-center gap-2 min-w-0">
          <div className="var-name-badge">{name}</div>
          <div className="min-w-0">
            <p className="text-[10px] text-dim">{label}</p>
            <p className="text-sm font-bold font-mono" style={{ color: 'var(--text-primary)' }}>
              {value % 1 === 0 ? value : parseFloat(value.toFixed(4))}{unit ? ` ${unit}` : ''}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 flex-shrink-0">
          <input
            type="number"
            value={value}
            step={step}
            min={min}
            max={max}
            disabled={isLocked}
            onChange={e => {
              const v = parseFloat(e.target.value);
              if (isFinite(v)) onChange(id, Math.min(max, Math.max(min, v)));
            }}
            className="input-mono w-20 text-right text-xs"
          />
          {onRandomize && (
            <button onClick={() => onRandomize(id)} disabled={isLocked} className="btn-icon" title="Randomize">
              <RotateCcw size={12} />
            </button>
          )}
          {onLock && (
            <button
              onClick={() => onLock(id)}
              className={`btn-icon ${isLocked ? 'active' : ''}`}
              title={isLocked ? 'Unlock' : 'Lock'}
            >
              {isLocked ? <Lock size={12} /> : <Unlock size={12} />}
            </button>
          )}
          {onMeta && (
            <button onClick={() => setExpand(e => !e)} className="btn-icon" title="Range settings">
              {expand ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
            </button>
          )}
        </div>
      </div>

      {/* Slider */}
      <div className="mt-2.5 relative z-10 opacity-90">
        <div className="slider-track" style={{ height: 6 }}>
          <div className="slider-fill" style={{ width: `${Math.max(0, Math.min(100, pct))}%` }} />
          <input
            type="range"
            className="slider absolute inset-0 w-full h-full"
            min={min} max={max} step={step} value={value}
            disabled={isLocked}
            onChange={e => onChange(id, parseFloat(e.target.value))}
          />
        </div>
        <div className="flex justify-between mt-1">
          <span className="text-[10px] font-mono text-dim">{min}</span>
          <span className="text-[10px] font-mono text-dim">{max}</span>
        </div>
      </div>

      {/* Expanded range settings */}
      <AnimatePresence>
        {expand && onMeta && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="pt-3 mt-2 border-t border-[var(--border)] grid grid-cols-3 gap-2">
              {[
                { label: 'Min', field: 'min' as const },
                { label: 'Max', field: 'max' as const },
                { label: 'Step', field: 'step' as const },
              ].map(f => (
                <div key={f.field} className="space-y-1">
                  <label className="text-[10px] text-dim uppercase">{f.label}</label>
                  <input
                    type="number"
                    defaultValue={variable[f.field]}
                    onBlur={e => {
                      const v = parseFloat(e.target.value);
                      if (isFinite(v)) onMeta(id, { [f.field]: v });
                    }}
                    className="input-mono w-full text-xs"
                  />
                </div>
              ))}
              <div className="space-y-1">
                <label className="text-[10px] text-dim uppercase">Unit</label>
                <input
                  type="text"
                  defaultValue={unit}
                  onBlur={e => onMeta(id, { unit: e.target.value })}
                  className="input-mono w-full text-xs"
                />
              </div>
              <div className="col-span-2 space-y-1">
                <label className="text-[10px] text-dim uppercase">Label</label>
                <input
                  type="text"
                  defaultValue={label}
                  onBlur={e => onMeta(id, { label: e.target.value })}
                  className="input-mono w-full text-xs"
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
