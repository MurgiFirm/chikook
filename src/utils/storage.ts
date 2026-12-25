import { createJSONStorage } from 'zustand/middleware';

/** Holds what the browser refused to save, until the page is closed. */
const unsaved = new Map<string, string>();

/** localStorage, but blocked or full storage never stops the app. */
export const storage = {
  getItem(key: string): string | null {
    if (unsaved.has(key)) return unsaved.get(key)!;
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  setItem(key: string, value: string) {
    try {
      localStorage.setItem(key, value);
      unsaved.delete(key);
    } catch {
      unsaved.set(key, value);
    }
  },
  removeItem(key: string) {
    unsaved.delete(key);
    try {
      localStorage.removeItem(key);
    } catch {
      // Nothing was saved.
    }
  },
};

/** For the stores' `persist`. */
export const jsonStorage = <T>() => createJSONStorage<T>(() => storage);

export const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);
