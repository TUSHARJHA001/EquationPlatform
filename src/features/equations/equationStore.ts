import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { SavedEquation, SimpleVariable } from '../../types';
import { parseEquation, buildDefaultVariables } from './equationParser';

const COLORS = ['#22d3ee','#818cf8','#34d399','#fbbf24','#f87171','#a78bfa'];
function genId() { return Math.random().toString(36).slice(2, 10); }
function getColor(i: number) { return COLORS[i % COLORS.length]; }

const DEFAULT_EQ = 'y = a * sin(b * x)';
const parsedDefault = parseEquation(DEFAULT_EQ);

interface EqStore {
  activeRaw: string;
  activeExpression: string;
  activeVariables: SimpleVariable[];
  activeIsValid: boolean;
  activeError?: string;
  activeColor: string;
  saved: SavedEquation[];

  setRawInput: (raw: string) => void;
  updateVariable: (name: string, value: number) => void;
  setVariableRange: (name: string, min: number, max: number, step: number) => void;
  saveActive: (name?: string, tags?: string[]) => string | null;
  loadSaved: (id: string) => void;
  deleteSaved: (id: string) => void;
  incrementUsed: (id: string) => void;
  setActiveColor: (c: string) => void;
  duplicateActive: () => void;
  resetVariables: () => void;
}

export const useEquationStore = create<EqStore>()(
  persist(
    (set, get) => ({
      activeRaw: DEFAULT_EQ,
      activeExpression: parsedDefault.expression,
      activeVariables: buildDefaultVariables(parsedDefault.variables),
      activeIsValid: parsedDefault.isValid,
      activeError: parsedDefault.error,
      activeColor: COLORS[0],
      saved: [],

      setRawInput: (raw) => {
        const parsed = parseEquation(raw);
        const vars = buildDefaultVariables(parsed.variables, get().activeVariables);
        set({ activeRaw: raw, activeExpression: parsed.expression, activeVariables: vars, activeIsValid: parsed.isValid, activeError: parsed.error });
      },

      updateVariable: (name, value) => {
        set(s => ({ activeVariables: s.activeVariables.map(v => v.name === name ? { ...v, value } : v) }));
      },

      setVariableRange: (name, min, max, step) => {
        set(s => ({ activeVariables: s.activeVariables.map(v => v.name === name ? { ...v, min, max, step } : v) }));
      },

      saveActive: (name, tags = []) => {
        const s = get();
        if (!s.activeIsValid) return null;
        const id = genId();
        const eq: SavedEquation = {
          id, name: name || s.activeRaw.slice(0, 40),
          raw: s.activeRaw, expression: s.activeExpression,
          variables: s.activeVariables.map(v => ({ ...v })),
          tags, createdAt: Date.now(), usedCount: 0, color: s.activeColor,
        };
        set(st => ({ saved: [eq, ...st.saved] }));
        return id;
      },

      loadSaved: (id) => {
        const eq = get().saved.find(s => s.id === id);
        if (!eq) return;
        set({ activeRaw: eq.raw, activeExpression: eq.expression, activeVariables: eq.variables.map(v => ({ ...v })), activeIsValid: true, activeError: undefined, activeColor: eq.color });
      },

      deleteSaved: (id) => set(s => ({ saved: s.saved.filter(e => e.id !== id) })),

      incrementUsed: (id) => set(s => ({ saved: s.saved.map(e => e.id === id ? { ...e, usedCount: e.usedCount + 1 } : e) })),

      setActiveColor: (activeColor) => set({ activeColor }),

      resetVariables: () => set(s => ({ activeVariables: s.activeVariables.map(v => ({ ...v, value: 1 })) })),
      duplicateActive: () => {
        const s = get();
        if (!s.activeIsValid) return;
        const id = genId();
        const eq: SavedEquation = { id, name: 'Copy of ' + s.activeRaw.slice(0,30), raw: s.activeRaw, expression: s.activeExpression, variables: s.activeVariables.map(v => ({ ...v })), tags: [], createdAt: Date.now(), usedCount: 0, color: getColor(get().saved.length) };
        set(st => ({ saved: [eq, ...st.saved] }));
      },
    }),
    { name: 'eqp_v3_eq', partialize: s => ({ saved: s.saved }) }
  )
);
