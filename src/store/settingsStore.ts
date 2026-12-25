import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { jsonStorage, storage } from '../utils/storage';

// Older versions had one switch for all sounds; start both new ones from it.
const soundWasOn = storage.getItem('sound-enabled') !== 'false';

interface SettingsStore {
  lang: 'en' | 'bn';
  setLang: (lang: 'en' | 'bn') => void;
  alarmSound: boolean;
  setAlarmSound: (on: boolean) => void;
  tapSound: boolean;
  setTapSound: (on: boolean) => void;
  timerTipSeen: boolean;
  seeTimerTip: () => void;
  keepAwake: boolean;
  setKeepAwake: (on: boolean) => void;
  showClips: boolean;
  setShowClips: (on: boolean) => void;
}

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      lang: navigator.language?.startsWith('bn') ? 'bn' : 'en',
      setLang: (lang) => set({ lang }),
      alarmSound: soundWasOn,
      setAlarmSound: (alarmSound) => set({ alarmSound }),
      tapSound: soundWasOn,
      setTapSound: (tapSound) => set({ tapSound }),
      timerTipSeen: false,
      seeTimerTip: () => set({ timerTipSeen: true }),
      keepAwake: true,
      setKeepAwake: (keepAwake) => set({ keepAwake }),
      showClips: true,
      setShowClips: (showClips) => set({ showClips }),
    }),
    { name: 'settings', storage: jsonStorage() }
  )
);
