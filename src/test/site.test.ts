import { expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { homePage, recipePage } from '../build/recipePages';
import { BUILTIN_RECIPES, type Recipe } from '../data/recipes';
import { translator } from '../i18n';
import { bn, en, type Key } from '../i18n/strings';
import { parse, recipeUrl } from '../router';

it('reads the page from the address', () => {
  expect(parse('/', '')).toEqual({ page: 'home' });
  expect(parse('/r/a%20b/', '')).toEqual({ page: 'recipe', id: 'a b' });
  expect(parse('/r/curry/', '#cook')).toEqual({ page: 'cook', id: 'curry' });
  expect(parse('/r/%E0%A4%A/', '')).toEqual({ page: 'home' });
  const id = 'my/own?recipe';
  expect(parse(recipeUrl(id), '')).toEqual({ page: 'recipe', id });
});

it('has the same blanks to fill in both languages', () => {
  const blanks = (s: string) => [...s.matchAll(/\{\w+\}/g)].map(String).sort();
  for (const key of Object.keys(en) as Key[]) expect(blanks(bn[key]), key).toEqual(blanks(en[key]));
});

it('speaks Bangla with Bangla digits, and falls back to English text', () => {
  const { t, clock, duration, pick } = translator('bn');
  expect(t('steps', { n: 13 })).toBe('১৩টি ধাপ');
  expect(clock(312)).toBe('০৫:১২');
  expect(duration(720, 900)).toBe('১২–১৫ মিনিট');
  expect(pick('Only English')).toBe('Only English');
  expect(translator('en').t('steps', { n: 1 })).toBe('1 step');
  expect(translator('en').heat('medium-low')).toBe('Medium-low heat');
});

it('has Bangla for everything in the built-in recipes', () => {
  for (const r of BUILTIN_RECIPES) {
    expect(r.nameBn && r.descriptionBn, r.id).toBeTruthy();
    for (const s of r.steps) {
      expect(s.descriptionBn, `${r.id} ${s.id}`).toBeTruthy();
      expect(!!s.doneWhenBn, `${r.id} ${s.id}`).toBe(!!s.doneWhen);
      expect(s.stage, `${r.id} ${s.id}`).toBeTruthy();
      expect(!!s.noteBn, `${r.id} ${s.id}`).toBe(!!s.note);
      for (const i of s.add ?? []) {
        expect(i.nameBn, i.name).toBeTruthy();
        expect(!!i.amountBn, i.name).toBe(!!i.amount);
      }
    }
    for (const i of r.ingredients ?? []) {
      expect(i.nameBn, i.name).toBeTruthy();
      expect(!!i.amountBn, i.name).toBe(!!i.amount);
    }
  }
});

it('leaves out only what a real step adds, and never the chicken or a check that it is cooked', () => {
  for (const r of BUILTIN_RECIPES) {
    const nice = r.ingredients!.filter((i) => i.skipAt);
    expect(nice.length, r.id).toBeGreaterThan(3);
    expect(nice.some((i) => /chicken(?!,)|salt$/i.test(i.name.replace(/\(.*/, ''))), r.id).toBe(false);
    for (const s of r.steps.filter((s) => s.skippable)) {
      expect(s.timerDuration, `${r.id} ${s.id}`).toBeUndefined();
      expect(nice.some((i) => i.skipAt!.includes(s.id)), `${r.id} ${s.id}`).toBe(true);
    }
  }
});

it('keeps steps short, and lists what the bachelor version leaves out just as the ingredients do', () => {
  for (const r of BUILTIN_RECIPES) {
    for (const s of r.steps) {
      expect(s.description.length, `${r.id} ${s.id}`).toBeLessThan(110);
      if (!s.add) continue;
      const skipped = r.ingredients!.some((i) => i.skipAt?.includes(s.id));
      expect(s.add.some((i) => i.optional), `${r.id} ${s.id}`).toBe(skipped);
      if (s.skippable) expect(s.add.every((i) => i.optional), `${r.id} ${s.id}`).toBe(true);
    }
  }
});

it('still says when the chicken is cooked', () => {
  const says = JSON.stringify(BUILTIN_RECIPES);
  for (const check of ['74°C (165°F) in the thickest part of each piece', 'the chicken is tender and fully cooked through', 'the rice and chicken are fully cooked', 'Once the chicken is fully cooked', 'no separate check for the chicken']) {
    expect(says).toContain(check);
  }
});

it('writes a page for sharing that says what the recipe says, safely', () => {
  const html = '<head><title>App</title><meta name="description" content="x" /></head>';
  const recipe: Recipe = { ...BUILTIN_RECIPES[0], id: 'x', name: 'Hot & "sour" </script>' };
  const page = recipePage(html, recipe, '/chikook/');
  expect(page).toContain('<title>Hot &amp; "sour"'.replace(/"/g, '&quot;'));
  expect(page).toContain('content="https://murgifirm.github.io/chikook/r/x/"');
  expect(page.match(/<\/script>/g)).toHaveLength(1);
  expect(JSON.parse(page.match(/ld\+json">(.*?)<\/script>/)![1]).recipeInstructions).toHaveLength(13);
});

it('has a preview picture for every shared link', () => {
  const html = '<head><title>App</title><meta name="description" content="x" /></head>';
  for (const page of [homePage(html, '/chikook/'), ...BUILTIN_RECIPES.map((r) => recipePage(html, r, '/chikook/'))]) {
    const images = [...page.matchAll(/og:image" content="https:\/\/murgifirm\.github\.io\/chikook\/(.*?)"/g)];
    expect(images).toHaveLength(1);
    expect(existsSync(`public/${images[0][1]}`), `${images[0][1]} is missing: npm run previews`).toBe(true);
  }
});
