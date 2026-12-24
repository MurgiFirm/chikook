import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { cookingSteps } from '../data/cookingSteps';
import type { CookingStep } from '../data/cookingSteps';
import type { RecipeStep } from '../data/recipes';
import { useRecipeStore } from './recipeStore';
import { timerId, useTimerStore } from './timerStore';
import { playChime } from '../utils/alarm';

// Helper: convert RecipeStep[] → CookingStep[] with completed = false
function toCookingSteps(steps: RecipeStep[]): CookingStep[] {
  return steps.map((s) => ({
    id: s.id,
    description: s.description,
    iconType: s.emoji,
    timerDuration: s.timerDuration,
    completed: false,
  }));
}

/** Starts the timer belonging to a step of the recipe being cooked. */
export function startStepTimer(step: CookingStep) {
  const recipe = useRecipeStore.getState().getActiveRecipe();
  if (!recipe || !step.timerDuration) return;
  useTimerStore.getState().start({
    recipeId: recipe.id,
    stepId: step.id,
    dish: recipe.name,
    label: step.description,
    duration: step.timerDuration,
  });
}

interface CookingStore {
  steps: CookingStep[];
  sourceSteps: CookingStep[]; // original uncompleted steps — used for reset
  currentStepIndex: number;

  // Actions
  loadRecipe: (steps: RecipeStep[]) => void;
  toggleStep: (stepId: number) => void;
  canCompleteStep: (stepId: number) => boolean;
  resetAllSteps: () => void;
}

export const useCookingStore = create<CookingStore>()(
  persist(
    (set, get) => ({
      steps: cookingSteps,
      sourceSteps: cookingSteps.map((s) => ({ ...s, completed: false })),
      currentStepIndex: 0,

      loadRecipe: (steps: RecipeStep[]) => {
        const converted = toCookingSteps(steps);
        useTimerStore.getState().clear();
        set({ steps: converted, sourceSteps: converted, currentStepIndex: 0 });
      },

      canCompleteStep: (stepId: number) => {
        const { steps } = get();
        const index = steps.findIndex((s) => s.id === stepId);
        return steps.slice(0, Math.max(index, 0)).every((s) => s.completed);
      },

      toggleStep: (stepId: number) => {
        const { steps, canCompleteStep } = get();
        const index = steps.findIndex((s) => s.id === stepId);
        if (index < 0 || !canCompleteStep(stepId)) return;

        const completed = !steps[index].completed;
        const updated = steps.map((s, i) => (i === index ? { ...s, completed } : s));
        set({ steps: updated, currentStepIndex: updated.filter((s) => s.completed).length });

        const recipeId = useRecipeStore.getState().activeRecipeId ?? '';
        const timers = useTimerStore.getState();
        if (completed) {
          playChime();
          timers.remove(timerId(recipeId, stepId));
          // The next step's timer starts by itself.
          const next = updated[index + 1];
          if (next && !next.completed) startStepTimer(next);
        } else {
          timers.removeWhere((t) => t.recipeId === recipeId && t.stepId >= stepId);
        }
      },

      resetAllSteps: () => {
        useTimerStore.getState().clear();
        set((state) => ({
          steps: state.sourceSteps.map((step) => ({ ...step, completed: false })),
          currentStepIndex: 0,
        }));
      },
    }),
    {
      name: 'cooking-storage',
      partialize: (state) => ({
        steps: state.steps,
        sourceSteps: state.sourceSteps,
        currentStepIndex: state.currentStepIndex,
      }),
    }
  )
);
