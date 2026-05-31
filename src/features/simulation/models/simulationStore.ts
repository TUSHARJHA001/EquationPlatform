import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { SimulationModel, SimulationResult, Variable, Equation, VariablePreset, Scenario, HistoryEntry } from '../../../types';
import { TEMPLATES } from '../../../lib/templates';
import { runSimulation } from '../../../lib/simulationEngine';
import { loadShareURL } from '../../../lib/exportUtils';

function genId() { return Math.random().toString(36).slice(2, 10); }
function pickColor() {
  const colors = ['#22d3ee','#818cf8','#34d399','#fbbf24','#f87171','#a78bfa','#38bdf8','#fb923c'];
  return colors[Math.floor(Math.random() * colors.length)];
}

interface SimStore {
  model: SimulationModel;
  result: SimulationResult | null;
  history: HistoryEntry[];

  // Model actions
  setModel: (m: SimulationModel) => void;
  resetToTemplate: () => void;
  runSim: () => void;

  // Variables
  setVariableValue: (id: string, value: number) => void;
  setVariableMeta: (id: string, updates: Partial<Variable>) => void;
  toggleVariableLock: (id: string) => void;
  randomizeVariable: (id: string) => void;
  addVariable: (name: string, label: string) => void;
  removeVariable: (id: string) => void;

  // Equations
  updateEquation: (id: string, updates: Partial<Equation>) => void;
  addEquation: (outputName: string) => void;
  removeEquation: (id: string) => void;

  // Presets
  addPreset: (name: string) => void;
  removePreset: (id: string) => void;
  applyPreset: (id: string) => void;

  // Scenarios
  addScenario: () => void;
  removeScenario: (id: string) => void;
  updateScenario: (id: string, updates: Partial<Scenario>) => void;

  // Chart config
  setChartPoints: (points: number) => void;
  setChartXRange: (min: number, max: number) => void;

  // History
  saveToHistory: (name: string) => void;
  loadFromHistory: (id: string) => void;
  removeHistory: (id: string) => void;
}

// Load initial model from URL share or localStorage
function getInitialModel(): SimulationModel {
  const shared = loadShareURL();
  if (shared) return shared;
  try {
    const raw = localStorage.getItem('eqp_v3_session');
    if (raw) return JSON.parse(raw) as SimulationModel;
  } catch { /* ignore */ }
  return TEMPLATES[0];
}

export const useSimStore = create<SimStore>()(
  persist(
    (set, get) => ({
      model: getInitialModel(),
      result: null,
      history: [],

      setModel: (model) => {
        set({ model });
        const result = runSimulation(model);
        set({ result });
      },

      resetToTemplate: () => {
        const { model } = get();
        const tmpl = TEMPLATES.find(t => t.id === model.id);
        if (tmpl) {
          const fresh = JSON.parse(JSON.stringify(tmpl)) as SimulationModel;
          set({ model: fresh, result: runSimulation(fresh) });
        }
      },

      runSim: () => {
        const { model } = get();
        set({ result: runSimulation(model) });
      },

      setVariableValue: (id, value) => {
        set(s => {
          const model = { ...s.model, variables: s.model.variables.map(v => v.id === id ? { ...v, value } : v) };
          return { model, result: runSimulation(model) };
        });
      },

      setVariableMeta: (id, updates) => {
        set(s => {
          const model = { ...s.model, variables: s.model.variables.map(v => v.id === id ? { ...v, ...updates } : v) };
          return { model, result: runSimulation(model) };
        });
      },

      toggleVariableLock: (id) => {
        set(s => {
          const model = { ...s.model, variables: s.model.variables.map(v => v.id === id ? { ...v, isLocked: !v.isLocked } : v) };
          return { model };
        });
      },

      randomizeVariable: (id) => {
        set(s => {
          const model = { ...s.model, variables: s.model.variables.map(v => {
            if (v.id !== id) return v;
            const lo = v.randomMin ?? v.min, hi = v.randomMax ?? v.max;
            const val = +(Math.max(v.min, Math.min(v.max, lo + Math.random() * (hi - lo)))).toFixed(3);
            return { ...v, value: val };
          })};
          return { model, result: runSimulation(model) };
        });
      },

      addVariable: (name, label) => {
        const newVar: Variable = { id: genId(), name, label, value: 1, min: 0, max: 100, step: 0.1, unit: '' };
        set(s => {
          const model = { ...s.model, variables: [...s.model.variables, newVar] };
          return { model, result: runSimulation(model) };
        });
      },

      removeVariable: (id) => {
        set(s => {
          const model = { ...s.model, variables: s.model.variables.filter(v => v.id !== id) };
          return { model, result: runSimulation(model) };
        });
      },

      updateEquation: (id, updates) => {
        set(s => {
          const model = { ...s.model, equations: s.model.equations.map(eq => eq.id === id ? { ...eq, ...updates } : eq) };
          return { model, result: runSimulation(model) };
        });
      },

      addEquation: (outputName) => {
        const eq: Equation = { id: genId(), expression: '0', outputName, unit: '', color: pickColor() };
        set(s => {
          const model = { ...s.model, equations: [...s.model.equations, eq] };
          // Add new output to yAxes
          const updatedModel = { ...model, chartConfig: { ...model.chartConfig, yAxes: [...model.chartConfig.yAxes, outputName] } };
          return { model: updatedModel, result: runSimulation(updatedModel) };
        });
      },

      removeEquation: (id) => {
        set(s => {
          const eq = s.model.equations.find(e => e.id === id);
          const model = {
            ...s.model,
            equations: s.model.equations.filter(e => e.id !== id),
            chartConfig: {
              ...s.model.chartConfig,
              yAxes: eq ? s.model.chartConfig.yAxes.filter(y => y !== eq.outputName) : s.model.chartConfig.yAxes,
            },
          };
          return { model, result: runSimulation(model) };
        });
      },

      addPreset: (name) => {
        const { model } = get();
        const vals: Record<string, number> = {};
        model.variables.forEach(v => { vals[v.id] = v.value; });
        const preset: VariablePreset = { id: genId(), name, variableValues: vals };
        set(s => ({ model: { ...s.model, presets: [...(s.model.presets || []), preset] } }));
      },

      removePreset: (id) => {
        set(s => ({ model: { ...s.model, presets: (s.model.presets || []).filter(p => p.id !== id) } }));
      },

      applyPreset: (id) => {
        set(s => {
          const preset = (s.model.presets || []).find(p => p.id === id);
          if (!preset) return s;
          const model = { ...s.model, variables: s.model.variables.map(v => ({ ...v, value: preset.variableValues[v.id] ?? v.value })) };
          return { model, result: runSimulation(model) };
        });
      },

      addScenario: () => {
        const { model } = get();
        const vals: Record<string, number> = {};
        model.variables.forEach(v => { vals[v.id] = v.value; });
        const scenario: Scenario = { id: genId(), name: `Scenario ${(model.scenarios?.length || 0) + 1}`, variableValues: vals };
        set(s => ({ model: { ...s.model, scenarios: [...(s.model.scenarios || []), scenario] } }));
      },

      removeScenario: (id) => {
        set(s => ({ model: { ...s.model, scenarios: (s.model.scenarios || []).filter(sc => sc.id !== id) } }));
      },

      updateScenario: (id, updates) => {
        set(s => ({ model: { ...s.model, scenarios: (s.model.scenarios || []).map(sc => sc.id === id ? { ...sc, ...updates } : sc) } }));
      },

      setChartPoints: (points) => {
        set(s => {
          const model = { ...s.model, chartConfig: { ...s.model.chartConfig, xAxis: { ...s.model.chartConfig.xAxis, points } } };
          return { model, result: runSimulation(model) };
        });
      },

      setChartXRange: (min, max) => {
        set(s => {
          const model = { ...s.model, chartConfig: { ...s.model.chartConfig, xAxis: { ...s.model.chartConfig.xAxis, min, max } } };
          return { model, result: runSimulation(model) };
        });
      },

      saveToHistory: (name) => {
        const { model } = get();
        const entry: HistoryEntry = { id: genId(), name, model: JSON.parse(JSON.stringify(model)), timestamp: Date.now() };
        set(s => ({ history: [entry, ...s.history].slice(0, 50) }));
      },

      loadFromHistory: (id) => {
        const entry = get().history.find(h => h.id === id);
        if (!entry) return;
        const model = JSON.parse(JSON.stringify(entry.model)) as SimulationModel;
        set({ model, result: runSimulation(model) });
      },

      removeHistory: (id) => {
        set(s => ({ history: s.history.filter(h => h.id !== id) }));
      },
    }),
    {
      name: 'eqp_v3_store',
      partialize: s => ({ history: s.history }),
    }
  )
);
