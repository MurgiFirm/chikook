import { isObject } from '../utils/storage';
import type { Ingredient, Recipe, RecipeStep, Stage, StepItem, VideoShape } from './recipes';

class Invalid extends Error {}

function required(v: unknown, what: string): string {
  if (typeof v !== 'string' || !v.trim()) throw new Invalid(`${what} must be a non-empty string`);
  return v;
}

/** Optional text: left out entirely when empty. */
function text(v: unknown, what: string): string | undefined {
  if (v === undefined || v === null || v === '') return undefined;
  if (typeof v !== 'string') throw new Invalid(`${what} must be text`);
  return v.trim() || undefined;
}

function seconds(v: unknown, what: string): number | undefined {
  if (v === undefined) return undefined;
  if (typeof v !== 'number' || !Number.isFinite(v) || v <= 0) {
    throw new Invalid(`${what} must be a number of seconds above 0, or left out`);
  }
  return v;
}

function list<T>(v: unknown, what: string, item: (x: Record<string, unknown>, i: number) => T): T[] | undefined {
  if (v === undefined) return undefined;
  if (!Array.isArray(v)) throw new Invalid(`${what} must be a list`);
  return v.map((x, i) => {
    if (!isObject(x)) throw new Invalid(`${what} item ${i + 1} must be an object`);
    return item(x, i);
  });
}

/** Drops empty optional fields so they never show up as blanks. */
const compact = <T extends object>(o: T): T =>
  Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)) as T;

function step(s: Record<string, unknown>, i: number): RecipeStep {
  const n = `Step ${i + 1}:`;
  if (typeof s.id !== 'number' || !Number.isInteger(s.id)) throw new Invalid(`${n} "id" must be a whole number`);
  const timerDuration = seconds(s.timerDuration, `${n} "timerDuration"`);
  const timerMax = seconds(s.timerMax, `${n} "timerMax"`);
  if (timerMax !== undefined && (timerDuration === undefined || timerMax <= timerDuration)) {
    throw new Invalid(`${n} "timerMax" needs a smaller "timerDuration"`);
  }
  let clip: RecipeStep['clip'];
  if (s.clip !== undefined) {
    const c = isObject(s.clip) ? s.clip : {};
    if (typeof c.start !== 'number' || typeof c.end !== 'number' || c.start < 0 || c.end <= c.start) {
      throw new Invalid(`${n} "clip" needs a "start" and a later "end", in seconds`);
    }
    clip = { start: c.start, end: c.end };
  }
  const stage = text(s.stage, `${n} "stage"`);
  if (stage && !['prepare', 'fry', 'masala', 'simmer', 'finish'].includes(stage)) {
    throw new Invalid(`${n} "stage" must be "prepare", "fry", "masala", "simmer" or "finish"`);
  }
  return compact({
    id: s.id,
    description: required(s.description, `${n} "description"`),
    timerDuration,
    timerMax,
    heat: text(s.heat, `${n} "heat"`),
    doneWhen: text(s.doneWhen, `${n} "doneWhen"`),
    descriptionBn: text(s.descriptionBn, `${n} "descriptionBn"`),
    doneWhenBn: text(s.doneWhenBn, `${n} "doneWhenBn"`),
    stage: stage as Stage | undefined,
    clip,
    add: list(s.add, `${n} "add"`, (x, k): StepItem =>
      compact({
        name: required(x.name, `${n} "add" item ${k + 1}: "name"`),
        amount: text(x.amount, `${n} "add" item ${k + 1}: "amount"`),
        nameBn: text(x.nameBn, `${n} "add" item ${k + 1}: "nameBn"`),
        amountBn: text(x.amountBn, `${n} "add" item ${k + 1}: "amountBn"`),
        optional: x.optional === true || undefined,
      })
    ),
    note: text(s.note, `${n} "note"`),
    noteBn: text(s.noteBn, `${n} "noteBn"`),
    skippable: s.skippable === true || undefined,
  });
}

function credit(v: unknown): Recipe['credit'] {
  if (v === undefined) return undefined;
  if (!isObject(v)) throw new Invalid('"credit" must be an object');
  const links = list(v.links, '"credit.links"', (l) => {
    const url = required(l.url, 'Link "url"');
    if (!/^https?:\/\//i.test(url)) throw new Invalid('Link "url" must start with http:// or https://');
    return { label: required(l.label, 'Link "label"'), url };
  });
  return { name: required(v.name, '"credit.name"'), links: links ?? [] };
}

function picture(v: unknown): Recipe['picture'] {
  if (v === undefined) return undefined;
  if (!isObject(v) || typeof v.file !== 'string' || !/^\w+$/.test(v.file)) {
    throw new Invalid('"picture.file" must be the name of one of YouTube’s pictures, such as "maxres1"');
  }
  if (v.zoom !== undefined && (typeof v.zoom !== 'number' || !(v.zoom >= 1 && v.zoom <= 4))) {
    throw new Invalid('"picture.zoom" must be a number from 1 to 4');
  }
  return compact({ file: v.file, at: text(v.at, '"picture.at"'), zoom: v.zoom as number | undefined });
}

function video(v: unknown): Recipe['video'] {
  if (v === undefined) return undefined;
  if (!isObject(v) || typeof v.youtubeId !== 'string' || !/^[\w-]{11}$/.test(v.youtubeId)) {
    throw new Invalid('"video.youtubeId" must be the 11-character YouTube id');
  }
  if (!['vertical', 'square', 'wide'].includes(v.shape as string)) {
    throw new Invalid('"video.shape" must be "vertical", "square" or "wide"');
  }
  return { youtubeId: v.youtubeId, shape: v.shape as VideoShape };
}

function build(raw: unknown): Recipe {
  if (!isObject(raw)) throw new Invalid('Root must be a JSON object {}');
  const id = required(raw.id, '"id"');
  if (id === 'quick') throw new Invalid('"id" can\'t be "quick", the app uses that for quick timers');
  const name = required(raw.name, '"name"');
  if (typeof raw.description !== 'string') throw new Invalid('"description" must be a string');
  const steps = list(raw.steps, '"steps"', step);
  if (!steps?.length) throw new Invalid('"steps" must be a non-empty array');
  const twice = steps.find((s, i) => steps.findIndex((t) => t.id === s.id) !== i);
  if (twice) throw new Invalid(`Two steps have "id" ${twice.id}. Each step needs its own number`);
  const clipsVideo = video(raw.video);
  if (!clipsVideo && steps.some((s) => s.clip)) throw new Invalid('Steps with a "clip" need a "video"');

  const skipAt = (v: unknown, i: number) => {
    if (v === undefined) return undefined;
    if (!Array.isArray(v) || !v.length || !v.every((id) => steps.some((s) => s.id === id))) {
      throw new Invalid(`Ingredient ${i + 1}: "skipAt" must be a list of step ids`);
    }
    return v as number[];
  };

  return compact({
    id,
    name,
    description: raw.description,
    steps,
    nameBn: text(raw.nameBn, '"nameBn"'),
    descriptionBn: text(raw.descriptionBn, '"descriptionBn"'),
    servings: text(raw.servings, '"servings"'),
    prepTime: text(raw.prepTime, '"prepTime"'),
    soakTime: text(raw.soakTime, '"soakTime"'),
    soakTimeBn: text(raw.soakTimeBn, '"soakTimeBn"'),
    ingredients: list(raw.ingredients, '"ingredients"', (x, i): Ingredient =>
      compact({
        name: required(x.name, `Ingredient ${i + 1}: "name"`),
        amount: text(x.amount, `Ingredient ${i + 1}: "amount"`),
        nameBn: text(x.nameBn, `Ingredient ${i + 1}: "nameBn"`),
        amountBn: text(x.amountBn, `Ingredient ${i + 1}: "amountBn"`),
        skipAt: skipAt(x.skipAt, i),
      })
    ),
    credit: credit(raw.credit),
    video: clipsVideo,
    picture: picture(raw.picture),
  });
}

export function validateRecipe(raw: unknown): { ok: true; recipe: Recipe } | { ok: false; error: string } {
  try {
    return { ok: true, recipe: build(raw) };
  } catch (e) {
    if (e instanceof Invalid) return { ok: false, error: e.message };
    throw e;
  }
}

/** Saved recipes that are whole enough to show; damaged ones are left out. */
export const savedRecipes = (v: unknown): Recipe[] =>
  (Array.isArray(v) ? v : []).filter(
    (r) =>
      isObject(r) &&
      typeof r.id === 'string' &&
      typeof r.name === 'string' &&
      Array.isArray(r.steps) &&
      r.steps.length > 0 &&
      r.steps.every((s) => isObject(s) && typeof s.description === 'string')
  );

/** Fixes what older versions let through, so a saved recipe still opens and works. */
export function repairSaved(recipe: Recipe): Recipe {
  const ids = new Set(recipe.steps.map((s) => s.id));
  const renumber = ids.size !== recipe.steps.length;
  return {
    ...recipe,
    steps: recipe.steps.map((s, i) => ({
      ...s,
      id: renumber ? i + 1 : s.id,
      timerDuration: s.timerDuration && s.timerDuration > 0 ? s.timerDuration : undefined,
    })),
  };
}
