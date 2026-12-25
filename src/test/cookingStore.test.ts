import { beforeEach, describe, expect, it } from 'vitest';
import { canTick, stepsOf, useCookingStore } from '../store/cookingStore';
import { useRecipeStore } from '../store/recipeStore';
import { useTimerStore } from '../store/timerStore';
import { undoable, useUndo } from '../undo';

const steps = [
  { id: 1, description: 'First' },
  { id: 2, description: 'Second' },
  { id: 3, description: 'Third', timerDuration: 180 },
];
const recipe = (id: string) => ({ id, name: id, description: '', steps });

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

  it('leaves a timer of seconds for a tap', () => {
    const short = [steps[0], { id: 2, description: 'Stir', timerDuration: 30 }];
    useRecipeStore.setState({ recipes: [{ ...recipe('a'), steps: short }] });
    tick('a', 1);
    expect(timers()).toEqual([]);
  });

  it('forgets which ingredients were ready once the dish is done', () => {
    cooking().toggleGot('a', 'salt');
    tick('a', 1, 2);
    expect(cooking().got.a).toEqual(['salt']);
    tick('a', 3);
    expect(cooking().got.a).toBeUndefined();
  });

  it('gives back a running timer lost to a stray tap', () => {
    tick('a', 1, 2);
    const [timer] = useTimerStore.getState().timers;
    undoable('timerStopped', () => tick('a', 3), timer);
    expect(timers()).toEqual([]);
    useUndo.getState().offer?.undo();
    expect(done('a')).toEqual([1, 2]);
    expect(useTimerStore.getState().timers).toEqual([timer]);
    expect(useUndo.getState().offer).toBeNull();
  });

  it('no longer offers a timer back once cooking has moved on', () => {
    tick('a', 1, 2);
    undoable('timerStopped', () => tick('a', 3), useTimerStore.getState().timers[0]);
    tick('b', 1);
    expect(useUndo.getState().offer).toBeNull();
  });

  it('starts from a later step, and stops the timers of the ones before', () => {
    tick('a', 1, 2);
    useRecipeStore.setState({ recipes: [{ ...recipe('a'), steps: [...steps, { id: 4, description: 'Fourth' }] }] });
    cooking().startFrom('a', 4);
    expect(done('a')).toEqual([1, 2, 3]);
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
