// The stores save to localStorage, which Node doesn't have.
const data = new Map<string, string>();

globalThis.localStorage = {
  getItem: (key: string) => data.get(key) ?? null,
  setItem: (key: string, value: string) => void data.set(key, String(value)),
  removeItem: (key: string) => void data.delete(key),
  clear: () => data.clear(),
  key: (index: number) => [...data.keys()][index] ?? null,
  get length() { return data.size; },
} as Storage;

// Zustand persist looks for it on window.
globalThis.window = globalThis as unknown as Window & typeof globalThis;
