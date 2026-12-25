import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { formatDuration } from '../utils/duration';
import { isObject, jsonStorage, storage } from '../utils/storage';

export type TimerStatus = 'running' | 'paused' | 'ringing';

export interface Timer {
  id: string;
  recipeId: string;
  stepId: number;
  dish: string;
  label: string;
  /** Seconds that Restart goes back to. */
  duration: number;
  /** When it finishes, or finished if ringing (ms since 1970). Saved, so closed time counts. */
  endsAt: number | null;
  /** Seconds left while paused. */
  remaining: number;
  status: TimerStatus;
}

/** Saved timers can be damaged; one that isn't whole would break every screen. */
const isTimer = (t: unknown): t is Timer =>
  isObject(t) &&
  ['id', 'recipeId', 'dish', 'label'].every((k) => typeof t[k] === 'string') &&
  ['stepId', 'duration', 'remaining'].every((k) => Number.isFinite(t[k])) &&
  (t.status === 'running' ? Number.isFinite(t.endsAt) : t.status === 'paused' || t.status === 'ringing');

export type TimerSpec = Pick<Timer, 'recipeId' | 'stepId' | 'dish' | 'label' | 'duration'>;

export const timerId = (recipeId: string, stepId: number) => `${recipeId}:${stepId}`;

export const secondsLeft = (t: Timer, now: number) =>
  t.status === 'running' && t.endsAt !== null ? Math.max(0, (t.endsAt - now) / 1000) : t.remaining;

/** "Finished 25 min ago", so you know how far over the food is. */
export function finishedAgo(t: Timer, now: number): string | null {
  if (t.status !== 'ringing' || !t.endsAt) return null;
  const minutes = Math.floor((now - t.endsAt) / 60000);
  return minutes < 1 ? 'Finished just now' : `Finished ${formatDuration(minutes * 60)} ago`;
}

const running = (t: Timer, seconds: number): Timer => ({
  ...t,
  status: 'running',
  endsAt: Date.now() + seconds * 1000,
  remaining: seconds,
});

/** Ringing first, then whichever finishes soonest. */
export const bySoonest = (timers: Timer[], now: number) =>
  [...timers].sort(
    (a, b) => Number(b.status === 'ringing') - Number(a.status === 'ringing') || secondsLeft(a, now) - secondsLeft(b, now)
  );

/** What to call a timer: quick timers have no step. */
export const timerName = (t: Timer) => (t.recipeId === 'quick' ? t.dish : `${t.dish} · Step ${t.stepId}`);

/** The single timer older versions saved inside 'cooking-storage'. */
export function legacyTimers(cookingJson: string | null, libraryJson: string | null): Timer[] {
  try {
    const old = JSON.parse(cookingJson ?? 'null')?.state;
    const t = old?.timer;
    if (!t || t.stepId === null) return [];
    const library = JSON.parse(libraryJson ?? 'null')?.state;
    const recipeId: string = library?.activeRecipeId ?? 'unknown';
    const saved: { id: string; name: string }[] = library?.recipes ?? library?.custom ?? [];
    const timer: Timer = {
      id: timerId(recipeId, t.stepId),
      recipeId,
      stepId: t.stepId,
      dish: saved.find((r) => r.id === recipeId)?.name ?? 'Recipe',
      label: old.steps?.find((s: { id: number }) => s.id === t.stepId)?.description ?? '',
      duration: t.duration,
      endsAt: null,
      remaining: t.remainingTime,
      status: 'paused',
    };
    if (t.isAlarming) return [{ ...timer, status: 'ringing', remaining: 0 }];
    return [t.isRunning ? running(timer, t.remainingTime) : timer];
  } catch {
    return [];
  }
}

interface TimerStore {
  timers: Timer[];
  start: (spec: TimerSpec) => void;
  pause: (id: string) => void;
  resume: (id: string) => void;
  restart: (id: string) => void;
  addTime: (id: string, seconds: number) => void;
  /** Stops and removes a timer. It does not tick the step. */
  remove: (id: string) => void;
  removeWhere: (match: (t: Timer) => boolean) => void;
  clear: () => void;
  /** Marks finished timers as ringing. Writes nothing while they are still counting. */
  tick: () => void;
}

// Read before anything else can overwrite the old saved data.
const migrated =
  storage.getItem('timers') === null
    ? legacyTimers(storage.getItem('cooking-storage'), storage.getItem('recipe-library'))
    : [];

export const useTimerStore = create<TimerStore>()(
  persist(
    (set, get) => {
      const change = (id: string, update: (t: Timer) => Timer) =>
        set((s) => ({ timers: s.timers.map((t) => (t.id === id ? update(t) : t)) }));

      return {
        timers: [],

        start: (spec) => {
          const id = timerId(spec.recipeId, spec.stepId);
          const timer = running({ ...spec, id, endsAt: null, remaining: spec.duration, status: 'paused' }, spec.duration);
          set((s) => ({ timers: [...s.timers.filter((t) => t.id !== id), timer] }));
        },

        pause: (id) =>
          change(id, (t) =>
            t.status === 'running' ? { ...t, status: 'paused', remaining: secondsLeft(t, Date.now()), endsAt: null } : t
          ),

        resume: (id) => change(id, (t) => (t.status === 'paused' ? running(t, t.remaining) : t)),

        restart: (id) => change(id, (t) => running(t, t.duration)),

        addTime: (id, seconds) =>
          change(id, (t) => {
            const left = secondsLeft(t, Date.now()) + seconds;
            return t.status === 'paused' ? { ...t, remaining: left } : running(t, left);
          }),

        remove: (id) => set((s) => ({ timers: s.timers.filter((t) => t.id !== id) })),

        removeWhere: (match) => set((s) => ({ timers: s.timers.filter((t) => !match(t)) })),

        clear: () => set({ timers: [] }),

        tick: () => {
          const now = Date.now();
          const done = (t: Timer) => t.status === 'running' && secondsLeft(t, now) <= 0;
          if (!get().timers.some(done)) return;
          // Another open copy may have stopped it while this one was asleep.
          void useTimerStore.persist.rehydrate();
          set((s) => ({
            timers: s.timers.map((t) => (done(t) ? { ...t, status: 'ringing', remaining: 0 } : t)),
          }));
        },
      };
    },
    {
      name: 'timers',
      storage: jsonStorage(),
      partialize: (s) => ({ timers: s.timers }),
      merge: (saved, current) => {
        const timers = isObject(saved) && Array.isArray(saved.timers) ? saved.timers.filter(isTimer) : [];
        return { ...current, timers };
      },
    }
  )
);

if (migrated.length) useTimerStore.setState({ timers: migrated });
