import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { GraphType, GraphRange } from '../../types';

interface GraphStore {
  graphType: GraphType;
  range: GraphRange;
  showGrid: boolean;
  showZeroLines: boolean;
  traceColor: string;
  setGraphType: (t: GraphType) => void;
  setRange: (r: Partial<GraphRange>) => void;
  toggleGrid: () => void;
  toggleZeroLines: () => void;
  setTraceColor: (c: string) => void;
}

export const useGraphStore = create<GraphStore>()(
  persist(
    (set) => ({
      graphType: 'cartesian',
      range: { xMin: -10, xMax: 10, resolution: 400 },
      showGrid: true,
      showZeroLines: true,
      traceColor: '#22d3ee',
      setGraphType: (graphType) => set({ graphType }),
      setRange: (r) => set(s => ({ range: { ...s.range, ...r } })),
      toggleGrid: () => set(s => ({ showGrid: !s.showGrid })),
      toggleZeroLines: () => set(s => ({ showZeroLines: !s.showZeroLines })),
      setTraceColor: (traceColor) => set({ traceColor }),
    }),
    {
      name: 'eqp_v3_graph',
      partialize: s => ({ graphType: s.graphType, range: s.range, showGrid: s.showGrid, showZeroLines: s.showZeroLines }),
    }
  )
);
