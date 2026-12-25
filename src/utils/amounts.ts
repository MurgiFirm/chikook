/** Amounts and times in a step, in either language. Another step's number is matched first so it can be left alone. */
const PARTS =
  /(step \d+|[০-৯]+ নম্বর)|((?:[\d০-৯]+(?:[-–][\d০-৯]+)?[¼½¾]?|[¼½¾])(?:°C(?: \(\d+°F\))?|টি| ?(?:tbsp|tsp|cups?|kg|g|ml|minutes?|seconds?|hours?|টেবিল চামচ|চা চামচ|কাপ|কেজি|গ্রাম|মিনিট|সেকেন্ড|ঘণ্টা|টুকরো)(?![a-z]))?)/gi;

/** Cuts a step into pieces, saying which ones are amounts. */
export function amounts(text: string): { text: string; amount: boolean }[] {
  const pieces: { text: string; amount: boolean }[] = [];
  let from = 0;
  for (const m of text.matchAll(PARTS)) {
    if (!m[2]) continue;
    if (m.index > from) pieces.push({ text: text.slice(from, m.index), amount: false });
    pieces.push({ text: m[2], amount: true });
    from = m.index + m[2].length;
  }
  if (from < text.length) pieces.push({ text: text.slice(from), amount: false });
  return pieces;
}
