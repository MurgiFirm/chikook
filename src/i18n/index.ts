import { useMemo } from 'react';
import type { Ingredient, Recipe } from '../data/recipes';
import { useSettingsStore } from '../store/settingsStore';
import { formatDuration, formatRange } from '../utils/duration';
import { formatClock } from '../utils/time';
import { bn, en, type Key } from './strings';

export type Lang = 'en' | 'bn';

const bnDigits = (s: string) => s.replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);

export function translator(lang: Lang) {
  const digits = (v: string | number) => (lang === 'bn' ? bnDigits(String(v)) : String(v));

  const t = (key: Key, vars: Record<string, string | number> = {}) => {
    const words = lang === 'bn' ? bn : en;
    const one = `${key}1` as Key;
    return (vars.n === 1 && words[one] ? words[one] : words[key]).replace(/\{(\w+)\}/g, (_, name) =>
      digits(vars[name] ?? '')
    );
  };

  /** The Bangla text where there is some, or else the English. */
  const pick = (english: string, bangla?: string) => (lang === 'bn' && bangla) || english;

  return {
    lang,
    t,
    pick,
    digits,
    clock: (seconds: number) => digits(formatClock(seconds)),
    duration: (seconds: number, max?: number) =>
      max ? formatRange(seconds, max, lang) : formatDuration(seconds, lang),
    recipeName: (r: Recipe) => pick(r.name, r.nameBn),
    amount: (i: Pick<Ingredient, 'amount' | 'amountBn'>) => (i.amount ? pick(i.amount, i.amountBn) : ''),
    /** "Medium heat". A heat we have no word for is shown as written. */
    heat: (heat: string) => {
      const known = heat.toLowerCase();
      const text = t('heat', { heat: known in en ? t(known as Key) : heat });
      return text[0].toUpperCase() + text.slice(1);
    },
  };
}

export const useT = () => {
  const lang = useSettingsStore((s) => s.lang);
  return useMemo(() => translator(lang), [lang]);
};
