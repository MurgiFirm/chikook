import { expect, it } from 'vitest';
import { BUILTIN_RECIPES } from '../data/recipes';
import { amounts } from '../utils/amounts';

const found = (text: string) => amounts(text).filter((p) => p.amount).map((p) => p.text);

it('finds amounts and times in a step', () => {
  expect(found('Add 1½ tsp coriander, 1 tsp cumin and ½ tsp garam masala.')).toEqual(['1½ tsp', '1 tsp', '½ tsp']);
  expect(found('Add 7 cardamoms and 8-10 peppercorns.')).toEqual(['7', '8-10']);
  expect(found('Lid on for 12-15 minutes.')).toEqual(['12-15 minutes']);
  expect(found('74°C (165°F) in the thickest part')).toEqual(['74°C (165°F)']);
  expect(found('Add 2 green chilies')).toEqual(['2']);
  expect(found('১½ চা চামচ ধনিয়া আর ৮-১০টি গোলমরিচ, ১০ মিনিট')).toEqual(['১½ চা চামচ', '৮-১০টি', '১০ মিনিট']);
});

it('leaves the number of another step alone', () => {
  expect(found('Take them out and keep them for step 11.')).toEqual([]);
  expect(found('তুলে রাখুন, ১১ নম্বর ধাপে লাগবে।')).toEqual([]);
});

it('never changes the words', () => {
  for (const s of BUILTIN_RECIPES.flatMap((r) => r.steps)) {
    for (const text of [s.description, s.descriptionBn!]) expect(amounts(text).map((p) => p.text).join('')).toBe(text);
  }
});
