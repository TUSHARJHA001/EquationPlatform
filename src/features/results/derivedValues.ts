import { evaluateAt, sampleExpression } from '../equations/equationCompiler';
import type { DerivedResult } from '../../types';
import type { Variable } from '../../types';

function varMap(variables: Variable[]): Record<string, number> {
  return Object.fromEntries(variables.map((v) => [v.name, v.value]));
}

function fmt(n: number, digits = 4): string {
  if (!isFinite(n)) return '—';
  if (Math.abs(n) > 1e6 || (Math.abs(n) < 1e-3 && n !== 0)) {
    return n.toExponential(3);
  }
  return parseFloat(n.toFixed(digits)).toString();
}

/**
 * Derives a set of quick-insight values from the equation.
 * Returns an array of labeled results to display in the ResultPanel.
 */
export function deriveResults(
  expression: string,
  variables: Variable[],
  xMin: number,
  xMax: number
): DerivedResult[] {
  if (!expression) return [];
  const scope = varMap(variables);
  const results: DerivedResult[] = [];

  // ── y at x = 0 (y-intercept) ─────────────────────────────
  const yAtZero = evaluateAt(expression, 0, scope);
  results.push({
    label: 'y-intercept',
    value: fmt(yAtZero),
    description: 'Value when x = 0',
  });

  // ── Current value at midpoint ─────────────────────────────
  const xMid = (xMin + xMax) / 2;
  const yMid = evaluateAt(expression, xMid, scope);
  results.push({
    label: `f(${fmt(xMid, 2)})`,
    value: fmt(yMid),
    description: 'Value at center of range',
  });

  // ── Sample range to get min/max ───────────────────────────
  const { x: xs, y: ys } = sampleExpression(expression, scope, xMin, xMax, 500);
  const validYs = (ys as (number | null)[]).filter((v): v is number => v !== null);

  if (validYs.length > 0) {
    const yMax = Math.max(...validYs);
    const yMin = Math.min(...validYs);

    const yMaxIdx = (ys as (number | null)[]).findIndex((v) => v === yMax);
    const yMinIdx = (ys as (number | null)[]).findIndex((v) => v === yMin);

    results.push({
      label: 'Maximum',
      value: fmt(yMax),
      description: `Peak near x = ${fmt(xs[yMaxIdx] ?? 0, 2)}`,
    });

    results.push({
      label: 'Minimum',
      value: fmt(yMin),
      description: `Trough near x = ${fmt(xs[yMinIdx] ?? 0, 2)}`,
    });

    // Range span
    results.push({
      label: 'Range span',
      value: fmt(yMax - yMin),
      description: 'Max − Min over x range',
    });
  }

  // ── Approximate slope at x = 0 (numerical derivative) ────
  const h = 1e-5;
  const dy = evaluateAt(expression, h, scope) - evaluateAt(expression, -h, scope);
  const slope = dy / (2 * h);
  if (isFinite(slope)) {
    results.push({
      label: 'Slope at x=0',
      value: fmt(slope),
      description: "f'(0) — numerical derivative",
    });
  }

  // ── Approximate zero crossing count ──────────────────────
  let crossings = 0;
  for (let i = 1; i < (ys as (number | null)[]).length; i++) {
    const prev = (ys as (number | null)[])[i - 1];
    const curr = (ys as (number | null)[])[i];
    if (prev !== null && curr !== null && Math.sign(prev) !== Math.sign(curr)) {
      crossings++;
    }
  }
  results.push({
    label: 'Zero crossings',
    value: crossings.toString(),
    description: 'Approximate sign changes (roots)',
  });

  return results;
}
