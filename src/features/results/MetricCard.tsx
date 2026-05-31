import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertTriangle } from 'lucide-react';
import type { MetricResult } from '../../types';

interface MetricCardProps {
  metric: MetricResult;
  index?: number;
}

function formatValue(v: number): string {
  if (v === 0) return '0';
  const abs = Math.abs(v);
  if (abs < 0.0001 || abs > 1_000_000) return v.toExponential(4);
  return new Intl.NumberFormat(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 6 }).format(v);
}

export function MetricCard({ metric, index = 0 }: MetricCardProps) {
  const { name, value, unit, color, error } = metric;
  const prevValue = useRef<number>(value);
  const [flash, setFlash] = useState(false);

  useEffect(() => {
    if (prevValue.current !== value) {
      setFlash(true);
      const t = setTimeout(() => setFlash(false), 700);
      prevValue.current = value;
      return () => clearTimeout(t);
    }
  }, [value]);

  const formatted = formatValue(value);

  return (
    <motion.div
      initial={{ opacity: 0, y: 18, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.28, delay: index * 0.06, ease: [0.4, 0, 0.2, 1] }}
      whileHover={{ y: -2, transition: { duration: 0.18 } }}
      className={`metric-card ${error ? 'has-error' : ''}`}
    >
      {/* Color accent top bar */}
      <div
        className="absolute top-0 left-4 right-4 h-0.5 rounded-full opacity-60"
        style={{ background: error ? '#f87171' : color }}
      />

      <div className="flex items-center gap-2 mb-3">
        <motion.div
          animate={flash ? { scale: [1, 1.35, 1], opacity: [1, 0.7, 1] } : {}}
          transition={{ duration: 0.5 }}
          className="w-2 h-2 rounded-full flex-shrink-0"
          style={{ background: error ? '#f87171' : color, boxShadow: `0 0 8px ${color}60` }}
        />
        <span className="text-xs font-semibold tracking-wider uppercase" style={{ color: 'var(--text-muted)' }}>
          {name}
        </span>
      </div>

      <AnimatePresence mode="wait">
        {error ? (
          <motion.div
            key="error"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center gap-1.5 text-xs"
            style={{ color: '#f87171' }}
          >
            <AlertTriangle size={12} className="flex-shrink-0" />
            <span className="truncate">{error}</span>
          </motion.div>
        ) : (
          <motion.div
            key={formatted}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22 }}
            className="flex items-baseline gap-1"
          >
            <span
              className="font-display text-3xl font-bold tracking-tight"
              style={{
                color: flash ? color : 'var(--text-primary)',
                transition: 'color 0.5s ease',
                fontFeatureSettings: '"tnum"',
              }}
            >
              {formatted}
            </span>
            {unit && (
              <span className="text-sm font-medium" style={{ color: 'var(--text-dim)' }}>
                {unit}
              </span>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
