import { beforeEach, describe, expect, it } from 'vitest';
import { BUILTIN_RECIPES, EXAMPLE_RECIPE_JSON } from '../data/recipes';
import { validateRecipe } from '../data/validateRecipe';
import { useRecipeStore } from '../store/recipeStore';
import { formatRange } from '../utils/duration';

const base = {
  id: 'r',
  name: 'R',
 
  description: '',
  steps: [{ id: 1, description: 'One' }],
};
const error = (change: object) => {
  const result = validateRecipe({ ...base, ...change });
  return result.ok ? null : result.error;
};
const step = (change: object) => error({ steps: [{ ...base.steps[0], ...change }] });

describe('importing', () => {
  it('accepts a plain recipe, the example and the built-in ones', () => {
    expect(error({})).toBeNull();
    expect(validateRecipe(JSON.parse(EXAMPLE_RECIPE_JSON)).ok).toBe(true);
    for (const recipe of BUILTIN_RECIPES) expect(validateRecipe(recipe)).toEqual({ ok: true, recipe });
  });

  it('leaves unknown amounts empty', () => {
    const result = validateRecipe({ ...base, ingredients: [{ name: 'salt', amount: '' }] });
    expect(result.ok && result.recipe.ingredients).toEqual([{ name: 'salt' }]);
  });

  it('keeps the id of quick timers for quick timers', () => {
    expect(error({ id: 'quick' })).toContain('quick');
  });

  it('rejects two steps with the same number', () => {
    expect(error({ steps: [base.steps[0], base.steps[0]] })).toContain('Two steps');
  });

  it('rejects timers of zero or less, and backwards ranges', () => {
    expect(step({ timerDuration: -5 })).toContain('above 0');
    expect(step({ timerDuration: 0 })).toContain('above 0');
    expect(step({ timerDuration: '60' })).toContain('above 0');
    expect(step({ timerDuration: 600, timerMax: 60 })).toContain('timerMax');
  });

  it('rejects clips without a video, bad videos and script links', () => {
    expect(step({ clip: { start: 1, end: 5 } })).toContain('video');
    expect(error({ video: { youtubeId: 'nope', shape: 'square' } })).toContain('youtubeId');
    expect(error({ credit: { name: 'x', links: [{ label: 'x', url: 'javascript:alert(1)' }] } })).toContain('http');
  });
});

describe('the library', () => {
  const store = () => useRecipeStore.getState();
  const builtin = BUILTIN_RECIPES[0];
  const ids = () => store().recipes.map((r) => r.id);
  const saved = () => JSON.parse(localStorage.getItem('recipe-library')!).state;

  beforeEach(async () => {
    localStorage.removeItem('recipe-library');
    useRecipeStore.setState({ custom: [], hidden: [], activeRecipeId: null });
    store().restoreBuiltins();
  });

  it('does not copy built-in recipes into storage', () => {
    store().importRecipe(base);
    expect(saved().custom.map((r: { id: string }) => r.id)).toEqual(['r']);
    expect(saved().recipes).toBeUndefined();
  });

  it('can restore a deleted built-in recipe', () => {
    store().deleteRecipe(builtin.id);
    expect(ids()).not.toContain(builtin.id);
    store().restoreBuiltins();
    expect(ids()).toContain(builtin.id);
  });

  it('opens a library saved by the old app', async () => {
    const stale = { ...base, id: 'chicken-curry-builtin', name: 'Old copy' };
    const broken = {
      ...base,
      steps: [base.steps[0], { ...base.steps[0], timerDuration: -5 }],
    };
    localStorage.setItem(
      'recipe-library',
      JSON.stringify({ state: { recipes: [stale, broken], activeRecipeId: 'r' }, version: 0 })
    );
    await useRecipeStore.persist.rehydrate();
    // the old curry is replaced by the corrected one, and the newer recipes appear
    expect(ids()).toEqual([...BUILTIN_RECIPES.map((r) => r.id), 'r']);
    expect(store().getActiveRecipe()?.steps.map((s) => [s.id, s.timerDuration])).toEqual([
      [1, undefined],
      [2, undefined],
    ]);
  });

  it('keeps the old built-in deleted if it was deleted', async () => {
    localStorage.setItem('recipe-library', JSON.stringify({ state: { recipes: [] }, version: 0 }));
    await useRecipeStore.persist.rehydrate();
    expect(ids()).toEqual(BUILTIN_RECIPES.slice(1).map((r) => r.id));
  });
});

describe('the built-in curry', () => {
  const curry = BUILTIN_RECIPES[0];
  const text = JSON.stringify(curry);

  it('has 13 steps, the garlic, and credit with links', () => {
    expect(curry.steps).toHaveLength(13);
    expect(curry.ingredients).toContainEqual(expect.objectContaining({ amount: '1 tbsp', name: 'garlic paste' }));
    expect(text).toContain('youtu.be/rV5geR7z7uk');
    expect(curry.credit?.name).toBe('Banglar Rannaghor');
  });

  it('uses the source’s 12-15 minutes and gives every step a clip in order', () => {
    expect(curry.steps[11]).toMatchObject({ timerDuration: 720, timerMax: 900 });
    const times = curry.steps.flatMap((s) => [s.clip!.start, s.clip!.end]);
    expect(times).toEqual([...times].sort((a, b) => a - b));
    expect(times.at(-1)).toBeLessThanOrEqual(184);
  });
});

it('writes times and ranges plainly', () => {
  expect(formatRange(30)).toBe('30 s');
  expect(formatRange(300)).toBe('5 min');
  expect(formatRange(14400)).toBe('4 h');
  expect(formatRange(720, 900)).toBe('12–15 min');
  expect(formatRange(2700, 3600)).toBe('45 min–1 h');
});

describe('built-in recipes', () => {
  it('have their own ids, credit the source and keep every clip in order inside the video', () => {
    const lengths: Record<string, number> = { rV5geR7z7uk: 190, wgqk0cZkv6Q: 115, CpLF2KQZdNM: 187, RVObVpUQjPE: 246, bjzd8TP8qck: 272 };
    expect(new Set(BUILTIN_RECIPES.map((r) => r.id)).size).toBe(BUILTIN_RECIPES.length);
    for (const recipe of BUILTIN_RECIPES) {
      expect(recipe.credit?.links.length).toBeGreaterThan(0);
      for (const step of recipe.steps) {
        expect(step.clip!.end).toBeGreaterThan(step.clip!.start);
        expect(step.clip!.end).toBeLessThanOrEqual(lengths[recipe.video!.youtubeId]);
      }
    }
  });
});
