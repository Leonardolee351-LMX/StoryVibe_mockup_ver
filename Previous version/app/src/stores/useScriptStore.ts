import { create } from 'zustand';
import type { Script } from '@/types';

interface ScriptState {
  scripts: Script[];
  activeScript: Script | null;
  historyOpen: boolean;
  selectedVersion: string;

  setActiveScript: (script: Script | null) => void;
  selectVersion: (versionId: string) => void;
  toggleHistory: () => void;
}

export const useScriptStore = create<ScriptState>((set) => ({
  scripts: [],
  activeScript: null,
  historyOpen: true,
  selectedVersion: 'v1',

  setActiveScript: (script) => set({ activeScript: script }),
  selectVersion: (versionId) => set({ selectedVersion: versionId }),
  toggleHistory: () => set((s) => ({ historyOpen: !s.historyOpen })),
}));
