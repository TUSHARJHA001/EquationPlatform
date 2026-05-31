import { create } from 'zustand';
import type { CenterTab, SimulateMode } from '../../types';

interface UIStore {
  activeTab: CenterTab;
  simulateMode: SimulateMode;
  saveDialogOpen: boolean;
  exportDialogOpen: boolean;
  shareDialogOpen: boolean;
  historyOpen: boolean;
  aiLoading: boolean;
  setTab: (t: CenterTab) => void;
  setSimulateMode: (m: SimulateMode) => void;
  setSaveDialog: (v: boolean) => void;
  setExportDialog: (v: boolean) => void;
  setShareDialog: (v: boolean) => void;
  setHistoryOpen: (v: boolean) => void;
  setAiLoading: (v: boolean) => void;
}

export const useUIStore = create<UIStore>()((set) => ({
  activeTab: 'simulate',
  simulateMode: 'graph',
  saveDialogOpen: false,
  exportDialogOpen: false,
  shareDialogOpen: false,
  historyOpen: false,
  aiLoading: false,
  setTab: (activeTab) => set({ activeTab }),
  setSimulateMode: (simulateMode) => set({ simulateMode }),
  setSaveDialog: (saveDialogOpen) => set({ saveDialogOpen }),
  setExportDialog: (exportDialogOpen) => set({ exportDialogOpen }),
  setShareDialog: (shareDialogOpen) => set({ shareDialogOpen }),
  setHistoryOpen: (historyOpen) => set({ historyOpen }),
  setAiLoading: (aiLoading) => set({ aiLoading }),
}));
