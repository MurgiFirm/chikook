import { useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';

/** What is open on top of a page. It has its own history entry, so the phone's Back closes it. */
export type Panel = 'settings' | 'timer' | 'import' | 'steps' | 'quit';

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
  /** For a panel: where the page under it was opened from. */
  under?: string;
  /** How many entries above the home page this is, if we came from there. */
  deep?: number;
  /** The step to open cooking at. */
  step?: number;
  /** How far down the page was when it was left. */
  y?: number;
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
/** Shows the new address. Between pages, and when a panel closes, the browser animates from the old picture to the new. */
function show(before: Route | null, swiped = false) {
  closing = false;
  const after = read();
  const { y } = entry();
  const update = () => {
    // On screen before scrolling: the old page may be too short.
    flushSync(() => {
      current = after;
      listeners.forEach((f) => f());
    });
    if (y !== undefined) window.scrollTo(0, y);
  };
  const where = (r: Route) => (r.page === 'home' ? '' : `${r.page} ${r.id}`);
  const moves = before && (where(before) !== where(after) || (before.panel && !after.panel));
  const still = swiped || document.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!moves || still || !document.startViewTransition) return update();
  // Rejected when a newer move cuts it short. The page has still changed.
  document.startViewTransition(update).ready.catch(() => {});
}
// A phone that slides the page itself on a swipe back needs no second animation.
const popped = (e: PopStateEvent) => show(current, e.hasUAVisualTransition);

const push = (state: Entry, url?: string) => {
  history.replaceState({ ...entry(), y: window.scrollY }, '');
  history.pushState(state, '', url);
};

function subscribe(listener: () => void) {
  if (!listeners.size) window.addEventListener('popstate', popped);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (!listeners.size) window.removeEventListener('popstate', popped);
  };
}

export const useRoute = () => useSyncExternalStore(subscribe, () => (current ??= read()));

export function navigate(url: string, { replace = false, step }: { replace?: boolean; step?: number } = {}) {
  if (replace) history.replaceState({ from: entry().from, deep: entry().deep, step, y: 0 }, '', url);
  else push({ from: here(), deep: deeper(), step, y: 0 }, url);
  show(current);
}

/** To the page above this one. Uses Back when we came from there, so history doesn't pile up. */
export function goUp(url: string) {
  const { panel, under } = entry();
  if (panel) {
    // The panel goes out of history too.
    if (under === url) return history.go(-2);
    window.addEventListener('popstate', () => navigate(url, { replace: true }), { once: true });
    return history.back();
  }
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
  push({ from: here(), under: entry().from, deep: deeper(), panel });
  show(current);
}

let closing = false;
export function closePanel() {
  if (closing || !entry().panel) return;
  closing = true; // Back takes a moment; a second call would go one page too far.
  history.back();
}
