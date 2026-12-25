import { beforeEach, describe, expect, it } from 'vitest';
import { canTick, stepsOf, useCookingStore } from '../store/cookingStore';
import { useRecipeStore } from '../store/recipeStore';
import { useTimerStore } from '../store/timerStore';

const steps = [
  { id: 1, emoji: 'a', description: 'First' },
  { id: 2, emoji: 'b', description: 'Second' },
  { id: 3, emoji: 'c', description: 'Third', timerDuration: 60 },
];
const recipe = (id: string) => ({ id, name: id, emoji: 'x', description: '', steps });

const cooking = () => useCookingStore.getState();
const tick = (id: string, ...stepIds: number[]) => stepIds.forEach((s) => cooking().toggleStep(id, s));
const done = (id: string) => cooking().progress[id] ?? [];
const timers = () => useTimerStore.getState().timers.map((t) => t.id);

beforeEach(() => {
  useRecipeStore.setState({ recipes: [recipe('a'), recipe('b')], activeRecipeId: 'a' });
  cooking().resetAll();
});

describe('cooking steps', () => {
  it('only lets a step be ticked after the ones before it', () => {
    tick('a', 2);
    expect(done('a')).toEqual([]);
    expect(canTick(stepsOf(recipe('a'), [1]), 2)).toBe(true);
  });

  it('keeps each recipe’s progress and timers to itself', () => {
    tick('a', 1, 2);
    tick('b', 1);
    expect(done('a')).toEqual([1, 2]);
    expect(done('b')).toEqual([1]);
    expect(timers()).toEqual(['a:3']);
  });

  it('unticks the steps after an unticked one, and stops their timers', () => {
    tick('a', 1, 2);
    expect(timers()).toEqual(['a:3']);
    tick('a', 1);
    expect(done('a')).toEqual([]);
    expect(timers()).toEqual([]);
  });

  it('takes back the timer that a tick started', () => {
    tick('a', 1, 2);
    tick('a', 2);
    expect(timers()).toEqual([]);
  });

  it('starts over one recipe only', () => {
    tick('a', 1, 2);
    tick('b', 1, 2);
    cooking().resetRecipe('a');
    expect(done('a')).toEqual([]);
    expect(done('b')).toEqual([1, 2]);
    expect(timers()).toEqual(['b:3']);
  });
});

it('carries over ticks saved by the old app', async () => {
  localStorage.setItem('recipe-library', JSON.stringify({ state: { activeRecipeId: 'a' } }));
  localStorage.setItem(
    'cooking-storage',
    JSON.stringify({ state: { steps: [{ id: 1, completed: true }, { id: 2, completed: false }] }, version: 0 })
  );
  await useCookingStore.persist.rehydrate();
  expect(done('a')).toEqual([1]);
});
