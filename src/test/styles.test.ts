import { expect, it } from 'vitest';
import scss from '../styles/main.scss?raw';

const components = import.meta.glob<string>('../**/*.tsx', { query: '?raw', import: 'default', eager: true });

// Tailwind utilities, which need no rule of their own.
const utilities = /^(h|w)-\d+$|^font-semibold$/;

// Guards against deleting a screen's styles by accident.
it('has a style rule for every class the components use', () => {
  const used = Object.values(components).flatMap((code) =>
    [...code.matchAll(/className="([^"]*)"/g)].flatMap((m) => m[1].split(' ').filter(Boolean))
  );
  const missing = [...new Set(used)].filter(
    (name) => !utilities.test(name) && !new RegExp(`[.&]${name}(?![\\w-])`).test(scss)
  );
  expect(used.length).toBeGreaterThan(100);
  expect(missing).toEqual([]);
});
