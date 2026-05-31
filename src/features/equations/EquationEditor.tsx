import React, { useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertCircle, CheckCircle2, Sigma } from 'lucide-react';
import { useEquationStore } from './equationStore';

export function EquationEditor() {
  const { activeRaw, activeIsValid, activeError, setRawInput } = useEquationStore();
  const ref = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 140)}px`;
  }, [activeRaw]);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: 'var(--cyan-dim)', border: '1px solid rgba(34,211,238,0.2)' }}>
            <Sigma size={14} style={{ color: 'var(--cyan)' }} />
          </div>
          <div>
            <label className="text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Equation</label>
            <p className="text-[10px]" style={{ color: 'var(--text-dim)' }}>f(x) with variables a, b, c…</p>
          </div>
        </div>
        <AnimatePresence mode="wait">
          {activeRaw && (
            <motion.span key={String(activeIsValid)} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} transition={{ duration: 0.15 }} className={activeIsValid ? 'badge-ok' : 'badge-err'}>
              {activeIsValid ? <CheckCircle2 size={10} /> : <AlertCircle size={10} />}
              {activeIsValid ? 'Valid' : 'Error'}
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      <div className="relative">
        <div className="absolute inset-0 rounded-2xl blur-xl pointer-events-none" style={{ background: activeIsValid && activeRaw ? 'rgba(34,211,238,0.03)' : 'transparent' }} />
        <textarea
          ref={ref}
          value={activeRaw}
          onChange={e => setRawInput(e.target.value)}
          placeholder="y = a * sin(b * x)"
          spellCheck={false}
          rows={2}
          className={`equation-textarea ${activeIsValid || !activeRaw ? '' : 'invalid'}`}
          style={{ minHeight: '64px', borderRadius: 'var(--r-xl)' }}
        />
      </div>

      <AnimatePresence>
        {!activeIsValid && activeError && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="flex items-start gap-2 text-xs px-3 py-2.5 rounded-xl" style={{ color: 'var(--red)', background: 'var(--red-dim)', border: '1px solid rgba(248,113,113,0.2)' }}>
            <AlertCircle size={12} className="mt-0.5 flex-shrink-0" />
            <span>{activeError}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="surface-subtle px-3.5 py-2.5">
        <p className="text-[10px]" style={{ color: 'var(--text-dim)' }}>
          <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>Operators: </span>
          <span className="font-mono" style={{ color: 'var(--text-secondary)' }}>+ − * / ^ sin cos tan log exp sqrt abs pi e</span>
        </p>
      </div>
    </div>
  );
}
