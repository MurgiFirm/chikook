import { afterEach, beforeEach, expect, it, vi } from 'vitest';

beforeEach(() => {
  localStorage.clear();
  vi.resetModules();
});
afterEach(() => vi.restoreAllMocks());

const save = (key: string, state: unknown, version = 0) =>
  localStorage.setItem(key, JSON.stringify({ state, version }));

it('leaves out damaged saved data and keeps the rest', async () => {
  const good = { id: 'quick:1', recipeId: 'quick', stepId: 1, dish: 'Rice', label: '', duration: 60, endsAt: null, remaining: 30, status: 'paused' };
  save('timers', { timers: [good, null, { id: 'x' }, { ...good, status: 'running' }] });
  save('cooking-storage', { progress: { a: [1], b: null } }, 1);
  const recipe = { id: 'mine', name: 'Mine', emoji: 'x', description: '', steps: [{ id: 1, description: 'Go', emoji: 'x' }] };
  save('recipe-library', { custom: [recipe, null, { id: 'z', name: 'z' }], hidden: null, activeRecipeId: 'mine' }, 1);

  const { useTimerStore } = await import('../store/timerStore');
  const { useCookingStore } = await import('../store/cookingStore');
  const { useRecipeStore } = await import('../store/recipeStore');
  expect(useTimerStore.getState().timers).toEqual([good]);
  expect(useCookingStore.getState().progress).toEqual({ a: [1] });
  expect(useRecipeStore.getState().custom).toEqual([recipe]);
  expect(useRecipeStore.getState().getActiveRecipe()?.id).toBe('mine');
});

it.each(['timers', 'cooking-storage', 'recipe-library'])('starts when "%s" is null inside', async (key) => {
  save(key, null, key === 'timers' ? 0 : 1);
  const { useTimerStore } = await import('../store/timerStore');
  const { useRecipeStore } = await import('../store/recipeStore');
  expect(useTimerStore.getState().timers).toEqual([]);
  expect(useRecipeStore.getState().recipes.length).toBeGreaterThan(0);
});

it('works without saving when storage is blocked', async () => {
  const no = () => {
    throw new Error('blocked');
  };
  vi.spyOn(localStorage, 'getItem').mockImplementation(no);
  vi.spyOn(localStorage, 'setItem').mockImplementation(no);
  const { useTimerStore } = await import('../store/timerStore');
  useTimerStore.getState().start({ recipeId: 'quick', stepId: 1, dish: 'Rice', label: '', duration: 60 });
  expect(useTimerStore.getState().timers).toHaveLength(1);
});

it('picks up changes from another open copy, but keeps its own open recipe', async () => {
  const listeners: Record<string, (e: { key: string }) => void> = {};
  vi.stubGlobal('addEventListener', (type: string, f: (e: { key: string }) => void) => (listeners[type] = f));
  vi.stubGlobal('document', { addEventListener: () => {} });
  const { keepCopiesInStep } = await import('../store/sync');
  const { useTimerStore } = await import('../store/timerStore');
  const { useRecipeStore } = await import('../store/recipeStore');
  keepCopiesInStep();
  useRecipeStore.getState().setActiveRecipe('here');
  useTimerStore.getState().start({ recipeId: 'quick', stepId: 1, dish: 'Rice', label: '', duration: 60 });

  save('timers', { timers: [] });
  listeners.storage({ key: 'timers' });
  save('recipe-library', { custom: [], hidden: [], activeRecipeId: 'there' }, 1);
  listeners.storage({ key: 'recipe-library' });

  expect(useTimerStore.getState().timers).toEqual([]);
  expect(useRecipeStore.getState().activeRecipeId).toBe('here');
  vi.unstubAllGlobals();
});
