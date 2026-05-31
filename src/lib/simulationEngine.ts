import { create, all } from 'mathjs';
import type { SimulationModel, SimulationResult } from '../types';

const math = create(all, { number: 'number' });

export function runSimulation(model: SimulationModel): SimulationResult {
  const { variables, equations, chartConfig } = model;

  // Build evaluation scope
  const scope: Record<string, number> = {};
  variables.forEach(v => { scope[v.name] = v.value; });

  // Compute current-value metrics
  const metrics = equations.map(eq => {
    try {
      const result = math.evaluate(eq.expression, { ...scope }) as number;
      const value = Number(result);
      if (!isFinite(value)) {
        return {
          id: eq.id, name: eq.outputName, value: 0, unit: eq.unit, color: eq.color,
          error: value === Infinity || value === -Infinity ? 'Division by zero / overflow' : 'Not a number'
        };
      }
      return { id: eq.id, name: eq.outputName, value, unit: eq.unit, color: eq.color };
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e);
      return { id: eq.id, name: eq.outputName, value: 0, unit: eq.unit, color: eq.color, error: msg };
    }
  });

  // Generate chart data sweeping x-axis variable
  const data: Record<string, number>[] = [];
  const { xAxis, yAxes } = chartConfig;
  const xVar = variables.find(v => v.id === xAxis.variableId);

  if (xVar) {
    const min = xAxis.min ?? xVar.min;
    const max = xAxis.max ?? xVar.max;
    const points = xAxis.points ?? 100;
    const step = (max - min) / points;

    for (let i = 0; i <= points; i++) {
      const xVal = min + i * step;
      const pointScope = { ...scope, [xVar.name]: xVal };
      const point: Record<string, number> = { [xAxis.label]: xVal };

      equations.forEach(eq => {
        if (yAxes.includes(eq.outputName)) {
          try {
            const res = math.evaluate(eq.expression, pointScope) as number;
            const v = Number(res);
            point[eq.outputName] = isFinite(v) ? v : 0;
          } catch { point[eq.outputName] = 0; }
        }
      });
      data.push(point);
    }
  }

  return { data, metrics };
}

export function validateExpression(
  expression: string,
  variableNames: string[]
): { valid: boolean; error?: string } {
  if (!expression.trim()) return { valid: false, error: 'Expression cannot be empty' };

  try {
    const node = math.parse(expression);
    const mathSymbols = new Set([
      'pi', 'e', 'i', 'Infinity',
      'sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'atan2',
      'sinh', 'cosh', 'tanh',
      'log', 'log2', 'log10', 'exp', 'sqrt', 'cbrt', 'abs',
      'ceil', 'floor', 'round', 'sign', 'min', 'max', 'mod', 'pow'
    ]);
    const unknown: string[] = [];
    node.traverse((n: any) => {
      if (n.isSymbolNode && n.name && !variableNames.includes(n.name) && !mathSymbols.has(n.name)) {
        unknown.push(n.name as string);
      }
    });
    if (unknown.length > 0) {
      return { valid: false, error: `Unknown: ${unknown.join(', ')}` };
    }
    const dummy: Record<string, number> = {};
    variableNames.forEach(v => { dummy[v] = 1; });
    const res = Number(math.evaluate(expression, dummy));
    if (!isFinite(res)) return { valid: false, error: 'May divide by zero or overflow' };
    return { valid: true };
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : String(e);
    return { valid: false, error: msg.split('\n')[0] };
  }
}
