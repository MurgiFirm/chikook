import { beforeEach, describe, expect, it } from 'vitest';
import { useCookingStore } from '../store/cookingStore';

const steps = [
  { id: 1, emoji: 'a', description: 'First' },
  { id: 2, emoji: 'b', description: 'Second' },
];

describe('cooking steps', () => {
  beforeEach(() => useCookingStore.getState().loadRecipe(steps));

  it('only lets a step be ticked after the ones before it', () => {
    expect(useCookingStore.getState().canCompleteStep(2)).toBe(false);
    useCookingStore.getState().toggleStep(1);
    expect(useCookingStore.getState().canCompleteStep(2)).toBe(true);
  });
});
