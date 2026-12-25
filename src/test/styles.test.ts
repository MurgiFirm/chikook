import { expect, it } from 'vitest';

const styles = import.meta.glob<string>('../styles/*.scss', { query: '?raw', import: 'default', eager: true });
const scss = Object.values(styles).join('\n');
const components = import.meta.glob<string>('../**/*.tsx', { query: '?raw', import: 'default', eager: true });


// Guards against deleting a screen's styles by accident.
it('has a style rule for every class the components use', () => {
  const used = Object.values(components).flatMap((code) =>
    [...code.matchAll(/className="([^"]*)"/g)].flatMap((m) => m[1].split(' ').filter(Boolean))
  );
  const missing = [...new Set(used)].filter(
    (name) => !new RegExp(`[.&]${name}(?![\\w-])`).test(scss)
  );
  expect(used.length).toBeGreaterThan(80);
  expect(missing).toEqual([]);
});
