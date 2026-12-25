const UNITS = {
  en: { s: 's', min: 'min', h: 'h' },
  bn: { s: 'সেকেন্ড', min: 'মিনিট', h: 'ঘণ্টা' },
};
const number = (n: number, lang: 'en' | 'bn') => (lang === 'bn' ? n.toLocaleString('bn-BD') : String(n));

/** "30 s", "5 min", "1 h 30 min" */
export function formatDuration(seconds: number, lang: 'en' | 'bn' = 'en'): string {
  const u = UNITS[lang];
  const say = (n: number, unit: string) => `${number(n, lang)} ${unit}`;
  if (seconds < 60) return say(seconds, u.s);
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return say(minutes, u.min);
  const hours = say(Math.floor(minutes / 60), u.h);
  return minutes % 60 ? `${hours} ${say(minutes % 60, u.min)}` : hours;
}

/** A single time, or a range such as "12–15 min". */
export function formatRange(seconds: number, max?: number, lang: 'en' | 'bn' = 'en'): string {
  if (!max) return formatDuration(seconds, lang);
  const [from, to] = [formatDuration(seconds, lang), formatDuration(max, lang)];
  const unit = to.split(' ').pop()!;
  return from.endsWith(` ${unit}`) && from.split(' ').length === 2
    ? `${from.split(' ')[0]}–${to}`
    : `${from}–${to}`;
}
