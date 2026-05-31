import { create } from "zustand";
import {
  type WaveSimState,
  type WaveSimConfig,
  type WaveComponent,
  defaultWaveConfig,
} from "../engine/waveEngine";

interface WaveSimStore extends WaveSimState {
  setRunning: (v: boolean) => void;
  setTime: (t: number) => void;
  tickTime: (dt: number) => void;
  updateConfig: (patch: Partial<WaveSimConfig>) => void;
  updateComponent: (id: string, patch: Partial<WaveComponent>) => void;
  addComponent: () => void;
  removeComponent: (id: string) => void;
  resetTime: () => void;
}

let _nextId = 3;

export const useWaveStore = create<WaveSimStore>()((set, get) => ({
  time: 0,
  isRunning: false,
  config: defaultWaveConfig(),

  setRunning: (isRunning) => set({ isRunning }),
  setTime: (time) => set({ time }),
  tickTime: (dt) => set((s) => ({ time: s.time + dt * s.config.timeScale })),
  resetTime: () => set({ time: 0, isRunning: false }),

  updateConfig: (patch) =>
    set((s) => ({ config: { ...s.config, ...patch } })),

  updateComponent: (id, patch) =>
    set((s) => ({
      config: {
        ...s.config,
        components: s.config.components.map((c) =>
          c.id === id ? { ...c, ...patch } : c
        ),
      },
    })),

  addComponent: () => {
    const id = `w${_nextId++}`;
    set((s) => ({
      config: {
        ...s.config,
        components: [
          ...s.config.components,
          { id, amplitude: 0.5, frequency: 2, phase: 0, damping: 0, enabled: true },
        ],
      },
    }));
  },

  removeComponent: (id) =>
    set((s) => ({
      config: {
        ...s.config,
        components: s.config.components.filter((c) => c.id !== id),
      },
    })),
}));
