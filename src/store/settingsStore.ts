import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface SettingsStore {
  keepAwake: boolean;
  setKeepAwake: (on: boolean) => void;
  showClips: boolean;
  setShowClips: (on: boolean) => void;
}

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      keepAwake: true,
      setKeepAwake: (keepAwake) => set({ keepAwake }),
      showClips: true,
      setShowClips: (showClips) => set({ showClips }),
    }),
    { name: 'settings' }
  )
);
