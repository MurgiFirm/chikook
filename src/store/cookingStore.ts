import { useMemo } from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Recipe } from '../data/recipes';
import { useRecipeStore } from './recipeStore';
import { timerId, useTimerStore } from './timerStore';
import { playChime } from '../utils/alarm';
import { isObject, jsonStorage, storage } from '../utils/storage';

export interface CookingStep {
  id: number;
  description: string;
  timerDuration?: number; // in seconds
  timerMax?: number;
  heat?: string;
  doneWhen?: string;
  descriptionBn?: string;
  clip?: { start: number; end: number };
  completed: boolean;
  iconType: string;
}

/** A recipe's steps with the ticked ones marked. */
export const stepsOf = (recipe: Recipe | null | undefined, done: number[] = []): CookingStep[] =>
  recipe?.steps.map((s) => ({
    id: s.id,
    description: s.description,
    iconType: s.emoji,
    timerDuration: s.timerDuration,
    timerMax: s.timerMax,
    heat: s.heat,
    doneWhen: s.doneWhen,
    descriptionBn: s.descriptionBn,
    clip: s.clip,
    completed: done.includes(s.id),
  })) ?? [];

/** A step can be ticked once every step before it is. */
export const canTick = (steps: CookingStep[], stepId: number) => {
  const index = steps.findIndex((s) => s.id === stepId);
  return index >= 0 && steps.slice(0, index).every((s) => s.completed);
};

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

  toggleStep: (recipeId: string, stepId: number) => void;
  /** Start over: untick this recipe's steps and stop its timers. */
  resetRecipe: (recipeId: string) => void;
  resetAll: () => void;
}

export const useCookingStore = create<CookingStore>()(
  persist(
    (set, get) => ({
      progress: {},

      toggleStep: (recipeId, stepId) => {
        const recipe = useRecipeStore.getState().recipes.find((r) => r.id === recipeId);
        const done = get().progress[recipeId] ?? [];
        const steps = stepsOf(recipe, done);
        const index = steps.findIndex((s) => s.id === stepId);
        if (!recipe || index < 0) return;

        // Any ticked step can be unticked; ticking goes in order.
        const completed = !steps[index].completed;
        if (completed && !canTick(steps, stepId)) return;

        set({
          progress: {
            ...get().progress,
            [recipeId]: completed ? [...done, stepId] : done.filter((id) => id !== stepId),
          },
        });

        const next = steps[index + 1];
        if (completed) {
          playChime();
          useTimerStore.getState().remove(timerId(recipeId, stepId));
          // The next step's timer starts by itself.
          if (next && !next.completed) startStepTimer(recipe, next);
        } else if (next) {
          // Undo the timer that ticking this step started.
          useTimerStore.getState().remove(timerId(recipeId, next.id));
        }
      },

      resetRecipe: (recipeId) => {
        useTimerStore.getState().removeWhere((t) => t.recipeId === recipeId);
        set((s) => ({
          progress: Object.fromEntries(Object.entries(s.progress).filter(([id]) => id !== recipeId)),
        }));
      },

      resetAll: () => {
        useTimerStore.getState().clear();
        set({ progress: {} });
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
        const progress = isObject(saved) && isObject(saved.progress) ? saved.progress : {};
        return {
          ...current,
          progress: Object.fromEntries(Object.entries(progress).filter(([, done]) => Array.isArray(done))),
        } as CookingStore;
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
