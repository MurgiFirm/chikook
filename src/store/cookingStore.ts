import { useMemo } from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Recipe, RecipeStep } from '../data/recipes';
import { useRecipeStore } from './recipeStore';
import { timerId, useTimerStore } from './timerStore';
import { playChime } from '../utils/alarm';
import { isObject, jsonStorage, storage } from '../utils/storage';

export type CookingStep = RecipeStep & { completed: boolean };

/** A recipe's steps with the ticked ones marked. */
export const stepsOf = (recipe: Recipe | null | undefined, done: number[] = []): CookingStep[] =>
  recipe?.steps.map((s) => ({ ...s, completed: done.includes(s.id) })) ?? [];

/** A step can be ticked once every step before it is. */
export const canTick = (steps: CookingStep[], stepId: number) => {
  const index = steps.findIndex((s) => s.id === stepId);
  return index >= 0 && steps.slice(0, index).every((s) => s.completed);
};

/** Shorter timers wait for a tap: 30 seconds would be over before the step is read. */
const STARTS_ITSELF = 120;

/** Starts the timer belonging to a step, unless it already has one. */
export function startStepTimer(recipe: Recipe, step: CookingStep) {
  const timers = useTimerStore.getState();
  if (!step.timerDuration || timers.timers.some((t) => t.id === timerId(recipe.id, step.id))) return;
  timers.start({
    recipeId: recipe.id,
    stepId: step.id,
    dish: recipe.name,
    label: step.description,
    duration: step.timerDuration,
  });
}

interface CookingStore {
  /** Ticked step ids, kept separately for each recipe. */
  progress: Record<string, number[]>;
  /** Ingredients ticked as ready, by name, for each recipe. */
  got: Record<string, string[]>;
  toggleGot: (recipeId: string, name: string) => void;
  /** Recipes cooked as the bachelor version: without the nice-to-haves. */
  bachelor: string[];
  setBachelor: (recipeId: string, on: boolean) => void;

  toggleStep: (recipeId: string, stepId: number) => void;
  /** Already this far: every step before this one counts as done, and their timers stop. */
  startFrom: (recipeId: string, stepId: number) => void;
  /** Start over: untick this recipe's steps and stop its timers. */
  resetRecipe: (recipeId: string) => void;
  resetAll: () => void;
}

const without = <T>(all: Record<string, T>, id: string) =>
  Object.fromEntries(Object.entries(all).filter(([key]) => key !== id));

/** Saved lists by recipe; damaged ones are dropped. */
const lists = <T>(saved: unknown) =>
  Object.fromEntries(Object.entries(isObject(saved) ? saved : {}).filter(([, v]) => Array.isArray(v))) as Record<string, T[]>;

export const useCookingStore = create<CookingStore>()(
  persist(
    (set, get) => ({
      progress: {},
      got: {},
      bachelor: [],

      setBachelor: (recipeId, on) =>
        set((s) => ({ bachelor: [...s.bachelor.filter((id) => id !== recipeId), ...(on ? [recipeId] : [])] })),

      toggleGot: (recipeId, name) =>
        set((s) => {
          const got = s.got[recipeId] ?? [];
          return { got: { ...s.got, [recipeId]: got.includes(name) ? got.filter((n) => n !== name) : [...got, name] } };
        }),

      toggleStep: (recipeId, stepId) => {
        const recipe = useRecipeStore.getState().recipes.find((r) => r.id === recipeId);
        const done = get().progress[recipeId] ?? [];
        const steps = stepsOf(recipe, done);
        const index = steps.findIndex((s) => s.id === stepId);
        if (!recipe || index < 0) return;

        // Steps are done in order, so unticking one also unticks those after it.
        const completed = !steps[index].completed;
        if (completed && !canTick(steps, stepId)) return;

        const later = steps.slice(index).map((s) => s.id);

        set({
          progress: {
            ...get().progress,
            [recipeId]: completed ? [...done, stepId] : done.filter((id) => !later.includes(id)),
          },
          // Cooked: the next time starts with nothing ready.
          got: completed && index === steps.length - 1 ? without(get().got, recipeId) : get().got,
        });

        const next = steps[index + 1];
        if (completed) {
          playChime();
          useTimerStore.getState().remove(timerId(recipeId, stepId));
          if (next && !next.completed && (next.timerDuration ?? 0) >= STARTS_ITSELF) startStepTimer(recipe, next);
        } else {
          useTimerStore.getState().removeWhere((t) => t.recipeId === recipeId && later.includes(t.stepId));
        }
      },

      startFrom: (recipeId, stepId) => {
        const steps = useRecipeStore.getState().recipes.find((r) => r.id === recipeId)?.steps ?? [];
        const before = steps.slice(0, Math.max(0, steps.findIndex((s) => s.id === stepId))).map((s) => s.id);
        useTimerStore.getState().removeWhere((t) => t.recipeId === recipeId && before.includes(t.stepId));
        set((s) => ({ progress: { ...s.progress, [recipeId]: before } }));
      },

      resetRecipe: (recipeId) => {
        useTimerStore.getState().removeWhere((t) => t.recipeId === recipeId);
        set((s) => ({ progress: without(s.progress, recipeId), got: without(s.got, recipeId) }));
      },

      resetAll: () => {
        useTimerStore.getState().clear();
        set({ progress: {}, got: {} });
      },
    }),
    {
      name: 'cooking-storage',
      storage: jsonStorage(),
      version: 1,
      // Older versions kept one recipe's steps at a time.
      migrate: (saved) => {
        const old = saved as { steps?: { id: number; completed: boolean }[] } | null;
        const done = old?.steps?.filter((s) => s.completed).map((s) => s.id) ?? [];
        let recipeId: string | null = null;
        try {
          recipeId = JSON.parse(storage.getItem('recipe-library') ?? 'null')?.state?.activeRecipeId;
        } catch {
          // Unreadable library: nothing to attach the ticks to.
        }
        return { progress: recipeId && done.length ? { [recipeId]: done } : {} } as CookingStore;
      },
      merge: (saved, current) => {
        const { progress, got, bachelor } = isObject(saved) ? saved : {};
        return { ...current, progress: lists<number>(progress), got: lists<string>(got), bachelor: Array.isArray(bachelor) ? bachelor : [] };
      },
    }
  )
);

/** The steps of one recipe (by default the one being cooked). */
export function useSteps(recipeId?: string) {
  const recipe = useRecipeStore((s) => s.recipes.find((r) => r.id === (recipeId ?? s.activeRecipeId)));
  const done = useCookingStore((s) => s.progress[recipe?.id ?? '']);
  return useMemo(() => stepsOf(recipe, done), [recipe, done]);
}
