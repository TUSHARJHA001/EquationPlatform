import React, { useMemo } from 'react';
import { motion } from 'motion/react';
import { Activity, Sigma, FunctionSquare } from 'lucide-react';
import { useEquationStore } from '../equations/equationStore';
import { useGraphStore } from '../visualization/graphStore';
import { deriveResults } from './derivedValues';

function getIcon(label: string) {
  const l = label.toLowerCase();
  if (l.includes('mean') || l.includes('avg')) return <Activity size={11} />;
  if (l.includes('max') || l.includes('min')) return <FunctionSquare size={11} />;
  return <Sigma size={11} />;
}

export function ResultPanel() {
  const { activeExpression, activeVariables, activeIsValid } = useEquationStore();
  const { range } = useGraphStore();

  const results = useMemo(() => {
    if (!activeIsValid || !activeExpression) return [];
    return deriveResults(activeExpression, activeVariables as any, range.xMin, range.xMax);
  }, [activeExpression, activeVariables, activeIsValid, range.xMin, range.xMax]);

  if (!activeIsValid || results.length === 0) {
    return (
      <div className="flex items-center gap-3 px-3 py-2 rounded-xl border" style={{ borderColor: 'var(--border)', background: 'var(--bg-surface)' }}>
        <Sigma size={14} style={{ color: 'var(--text-dim)' }} />
        <p className="text-xs" style={{ color: 'var(--text-dim)' }}>
          {activeIsValid ? 'Enter an equation to see computed values.' : 'Fix equation to compute values.'}
        </p>
      </div>
    );
  }

  return (
    <div className="flex gap-2 flex-wrap stagger">
      {results.map((r, i) => (
        <motion.div
          key={r.label}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.2, delay: i * 0.03 }}
          whileHover={{ y: -1 }}
          title={r.description}
          className="group relative overflow-hidden flex-shrink-0 px-3 py-2 rounded-xl border transition-all cursor-default"
          style={{ background: 'var(--bg-surface)', borderColor: 'var(--border)' }}
        >
          <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity" style={{ background: 'linear-gradient(135deg, rgba(34,211,238,0.04), rgba(129,140,248,0.03))' }} />
          <div className="relative">
            <div className="flex items-center gap-1.5 mb-1">
              <div className="w-5 h-5 rounded-md flex items-center justify-center border" style={{ background: 'var(--bg-app)', borderColor: 'var(--border)', color: 'var(--cyan)' }}>
                {getIcon(r.label)}
              </div>
              <p className="text-[10px] uppercase font-semibold tracking-wide" style={{ color: 'var(--text-dim)' }}>{r.label}</p>
            </div>
            <p className="text-sm font-bold font-mono" style={{ color: 'var(--text-primary)' }}>{r.value}</p>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
