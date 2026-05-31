import { create, all } from 'mathjs';

const math = create(all, {});

type CompiledFn = { evaluate: (scope: Record<string, number>) => number };

// Cache compiled expressions to avoid recompilation
const compiledCache = new Map<string, CompiledFn>();

export function compileExpression(expression: string): CompiledFn | null {
  if (!expression.trim()) return null;

  if (compiledCache.has(expression)) {
    return compiledCache.get(expression)!;
  }

  try {
    const compiled = math.compile(expression);
    const wrapper: CompiledFn = {
      evaluate: (scope: Record<string, number>) => {
        try {
          const result = compiled.evaluate({ ...scope });
          const val = typeof result?.toNumber === 'function' ? result.toNumber() : Number(result);
          return isFinite(val) ? val : NaN;
        } catch {
          return NaN;
        }
      },
    };
    compiledCache.set(expression, wrapper);
    return wrapper;
  } catch {
    return null;
  }
}

/**
 * Evaluate expression at a single point.
 */
export function evaluateAt(
  expression: string,
  x: number,
  variables: Record<string, number>
): number {
  const fn = compileExpression(expression);
  if (!fn) return NaN;
  return fn.evaluate({ ...variables, x });
}

/**
 * Sample expression over x-range, returning [x[], y[]] pair.
 * Invalid/NaN points are kept as null to allow gaps in the graph.
 */
export function sampleExpression(
  expression: string,
  variables: Record<string, number>,
  xMin: number,
  xMax: number,
  resolution: number
): { x: number[]; y: (number | null)[] } {
  const fn = compileExpression(expression);
  if (!fn) return { x: [], y: [] };

  const xs: number[] = [];
  const ys: (number | null)[] = [];
  const step = (xMax - xMin) / Math.max(resolution - 1, 1);
  const scope = { ...variables };

  for (let i = 0; i < resolution; i++) {
    const xVal = xMin + i * step;
    xs.push(xVal);
    scope.x = xVal;
    const yVal = fn.evaluate(scope);
    // Cap extreme values to avoid chart distortion
    if (!isFinite(yVal) || Math.abs(yVal) > 1e10) {
      ys.push(null);
    } else {
      ys.push(yVal);
    }
  }

  return { x: xs, y: ys };
}

/**
 * Evaluate a single point for result panel display.
 */
export function evaluateScalar(
  expression: string,
  variables: Record<string, number>,
  xVal = 0
): number | null {
  const result = evaluateAt(expression, xVal, variables);
  return isFinite(result) ? result : null;
}

/** Clear the compile cache (call when memory matters) */
export function clearCache(): void {
  compiledCache.clear();
}
