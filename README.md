# ChefTimer

![Two ChefTimer screens: what to add in this step, and a running timer](public/og/home.jpg)

A phone web app for cooking chicken with your hands full: one step at a time in large text,
a short video clip of each step, and several timers at once.

Live: https://murgifirm.github.io/chikook/

## What it does

- Every recipe has its own page and link: ingredients to tick off, steps, video, share button.
- The cooking screen shows one step, readable from across the counter, in the colour of what the pot is doing:
  brown for frying, red for bhuna, amber for simmering, green when done.
- Each step plays its part of the recipe video (muted; can be turned off to save data).
- Named timers run side by side, survive a reload, and say how late you are.
- English and Bangla, light and dark.
- Recipes can be added as JSON; "Add your own recipe" shows an example.
- Installs to the home screen, opens where you were cooking, and works offline, except the videos.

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
npm run previews # redraw the shared-link pictures (public/og); needs Chrome
```

Built with React, TypeScript, Vite, Zustand (saved in the browser; there is no server) and vite-plugin-pwa.

| Where | What |
|---|---|
| `src/data/` | Built-in recipes and import checking |
| `src/store/` | Recipes, progress, timers, settings |
| `src/components/` | Screens |
| `src/i18n/` | Every word in English and Bangla |
| `src/router.ts` | Pages, links and the phone's Back button |
| `src/build/` | Writes a page per recipe, for sharing and search |
| `src/styles/` | Styling: site, cooking screen, panels |
| `src/brand.ts` | The app's name |

Changes go through a pull request with the checks passing; screenshots for anything visible.
Merging to `main` publishes the site.
