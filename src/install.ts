import { useSyncExternalStore } from 'react';

/** Chrome's install offer; not in the DOM types. */
interface InstallPrompt extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

let offer: InstallPrompt | null = null;
let installed = false;
const listeners = new Set<() => void>();
const changed = () => listeners.forEach((f) => f());

/** Call before the app draws: Chrome makes its offer only once, early on. */
export function listenForInstall() {
  installed = matchMedia('(display-mode: standalone)').matches || !!(navigator as { standalone?: boolean }).standalone;
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault(); // we ask at a better moment
    offer = e as InstallPrompt;
    changed();
  });
  window.addEventListener('appinstalled', () => {
    installed = true;
    offer = null;
    changed();
  });
}

async function install() {
  const asking = offer;
  if (!asking) return;
  offer = null; // it can be used once
  changed();
  await asking.prompt();
}

/** iPads call themselves Macs, but Macs have no touch screen. */
const isIos = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

/** "ask": we can open the browser's install window. "ios"/"other": we can only explain how. */
const state = () => (installed ? 'installed' : offer ? 'ask' : isIos() ? 'ios' : 'other');

export function useInstall() {
  const how = useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    state
  );
  return { how, install };
}
