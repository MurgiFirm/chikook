import { useSyncExternalStore } from 'react';

/** What is open on top of a page. It has its own history entry, so the phone's Back closes it. */
export type Panel = 'settings' | 'timer' | 'import';

export type Route = { panel?: Panel } & ({ page: 'home' } | { page: 'recipe' | 'cook'; id: string });

const base = import.meta.env.BASE_URL;

export const homeUrl = base;
export const recipeUrl = (id: string) => `${base}r/${encodeURIComponent(id)}/`;
export const cookUrl = (id: string) => `${recipeUrl(id)}#cook`;

export function parse(path: string, hash: string): Route {
  const id = path.startsWith(base) && path.slice(base.length).match(/^r\/([^/]+)/)?.[1];
  if (!id) return { page: 'home' };
  try {
    return { page: hash === '#cook' ? 'cook' : 'recipe', id: decodeURIComponent(id) };
  } catch {
    return { page: 'home' };
  }
}

interface Entry {
  panel?: Panel;
  /** The address this one was opened from, so going up can use Back. */
  from?: string;
  /** How many entries above the home page this is, if we came from there. */
  deep?: number;
  /** The step to open cooking at. */
  step?: number;
}
const entry = (): Entry => history.state ?? {};
const here = () => location.pathname + location.hash;
const read = (): Route => ({ ...parse(location.pathname, location.hash), panel: entry().panel });

const deeper = () => {
  const { page, panel } = read();
  const deep = page === 'home' && !panel ? 0 : entry().deep;
  return deep === undefined ? undefined : deep + 1;
};

let current: Route | null = null;
const listeners = new Set<() => void>();
const changed = () => {
  closing = false;
  current = read();
  listeners.forEach((f) => f());
};

function subscribe(listener: () => void) {
  if (!listeners.size) window.addEventListener('popstate', changed);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (!listeners.size) window.removeEventListener('popstate', changed);
  };
}

export const useRoute = () => useSyncExternalStore(subscribe, () => (current ??= read()));

export function navigate(url: string, { replace = false, step }: { replace?: boolean; step?: number } = {}) {
  if (replace) history.replaceState({ from: entry().from, deep: entry().deep, step }, '', url);
  else history.pushState({ from: here(), deep: deeper(), step }, '', url);
  changed();
  window.scrollTo(0, 0);
}

/** To the page above this one. Uses Back when we came from there, so history doesn't pile up. */
export function goUp(url: string) {
  if (entry().from === url) history.back();
  else navigate(url, { replace: true });
}

/** Home from any depth, taking the pages above it out of history: Back then leaves the app. */
export function goHome() {
  const { deep } = entry();
  if (deep) history.go(-deep);
  else navigate(homeUrl, { replace: true });
}

/** The step cooking was asked to open at. Used once, so a reload doesn't jump back to it. */
export const stepAsked = () => entry().step ?? null;
export const forgetStepAsked = () => history.replaceState({ ...entry(), step: undefined }, '');

export function openPanel(panel: Panel) {
  history.pushState({ from: here(), deep: deeper(), panel }, '');
  changed();
}

let closing = false;
export function closePanel() {
  if (closing || !entry().panel) return;
  closing = true; // Back takes a moment; a second call would go one page too far.
  history.back();
}
