# ChefTimer

A phone web app for cooking chicken with your hands full: one step at a time in large text,
a short video clip of each step, and several timers at once.

Live: https://murgifirm.github.io/chikook/

## What it does

- Cook mode shows one step, readable from across the counter. "All steps" shows the list and ingredients.
- Each step plays its part of the recipe video (muted; can be turned off to save data).
- Named timers run side by side, survive a reload, and ring until stopped.
- Recipes can be imported as JSON; the import screen shows the format.
- Installs to the home screen and works offline, except the videos.

A web app cannot promise to ring while the phone is locked. Keep it open while cooking.

## Recipes

The built-in recipes come from [Banglar Rannaghor](https://www.youtube.com/@BanglarRannaghor).
Steps are written in our own words, each recipe links its original, and videos are embedded from
YouTube, never copied. Amounts and times the source does not give are left empty.

## Development

```bash
npm ci
npm run dev      # http://localhost:5173
npm test
npm run lint
npm run build
```

Built with React, TypeScript, Vite, Zustand (saved in the browser; there is no server) and vite-plugin-pwa.

| Where | What |
|---|---|
| `src/data/` | Built-in recipes and import checking |
| `src/store/` | Recipes, progress, timers, settings |
| `src/components/` | Screens |
| `src/styles/main.scss` | All styling |

Changes go through a pull request with the checks passing; screenshots for anything visible.
Merging to `main` publishes the site.
