import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type PendingAsset = {
  id: string;
  name: string;
  type: 'image' | 'video' | 'text';
  source: 'library' | 'upload';
  size?: string;
  asset_id?: string;
  role?: string;
  purpose?: string;
};

export type PendingChatPayload = {
  id: string;
  text: string;
  assets: PendingAsset[];
  origin?: 'home' | 'home-preview' | 'generate';
  previewSummary?: string;
  quickMode?: 'guided' | 'script-first' | 'direct' | 'split';
};

interface AppState {
  sidebarOpen: boolean;
  setSidebarOpen: (v: boolean) => void;
  pendingChat: PendingChatPayload | null;
  setPendingChat: (payload: PendingChatPayload) => void;
  clearPendingChat: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      sidebarOpen: true,
      setSidebarOpen: (v) => set({ sidebarOpen: v }),
      pendingChat: null,
      setPendingChat: (payload) => set({ pendingChat: payload }),
      clearPendingChat: () => set({ pendingChat: null }),
    }),
    {
      name: 'storyvibe-app-state-v2',
      partialize: (state) => ({
        sidebarOpen: state.sidebarOpen,
      }),
    }
  )
);
