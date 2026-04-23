import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type PendingAsset = {
  id: string;
  name: string;
  type: 'image' | 'video' | 'text';
  source: 'library' | 'upload';
  size?: string;
};

export type PendingChatPayload = {
  id: string;
  text: string;
  assets: PendingAsset[];
};

interface AppState {
  activeNav: string;
  setActiveNav: (nav: string) => void;
  sidebarOpen: boolean;
  setSidebarOpen: (v: boolean) => void;
  pendingChat: PendingChatPayload | null;
  setPendingChat: (payload: PendingChatPayload) => void;
  clearPendingChat: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      activeNav: 'home',
      setActiveNav: (nav) => set({ activeNav: nav }),
      sidebarOpen: true,
      setSidebarOpen: (v) => set({ sidebarOpen: v }),
      pendingChat: null,
      setPendingChat: (payload) => set({ pendingChat: payload }),
      clearPendingChat: () => set({ pendingChat: null }),
    }),
    {
      name: 'storyvibe-app-state',
      partialize: (state) => ({
        activeNav: state.activeNav,
        sidebarOpen: state.sidebarOpen,
      }),
    }
  )
);
