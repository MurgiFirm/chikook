import type { useT } from './i18n';
import { useRecipeStore } from './store/recipeStore';
import type { Timer } from './store/timerStore';

type Words = ReturnType<typeof useT>;

/** What to call a timer, in the language in use. Falls back to what was saved with it. */
export function timerWords(timer: Timer, { t, pick, recipeName, duration }: Words) {
  const quick = timer.recipeId === 'quick';
  const recipe = useRecipeStore.getState().recipes.find((r) => r.id === timer.recipeId);
  const step = recipe?.steps.find((s) => s.id === timer.stepId);
  const dish = recipe ? recipeName(recipe) : timer.dish;
  return {
    name: quick ? timer.dish || t('quickTimer') : t('timerStep', { name: dish, n: timer.stepId }),
    label: quick ? duration(timer.duration) : step ? pick(step.description, step.descriptionBn) : timer.label,
    range: step?.timerMax && step.timerDuration ? duration(step.timerDuration, step.timerMax) : null,
  };
}

/** "Finished 25 min ago", so you know how far over the food is. */
export function finishedAgo(timer: Timer, now: number, { t, duration }: Pick<Words, 't' | 'duration'>): string | null {
  if (timer.status !== 'ringing' || !timer.endsAt) return null;
  const minutes = Math.floor((now - timer.endsAt) / 60000);
  return minutes < 1 ? t('finishedNow') : t('finishedAgo', { time: duration(minutes * 60) });
}
