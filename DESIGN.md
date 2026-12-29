# Design: Banana leaf

A phone app read at arm's length with wet hands. One thing to do per screen, and it is yellow.

## Colour (`src/styles/site.scss`)

| Token | Value | For |
|---|---|---|
| `--paper` | `#0c3524` | Every page |
| `--raise` | `#1a4a35` | Quiet buttons, cards, timer rows |
| `--deep` | `#08281b` | The bar at the bottom of home, text fields |
| `--ink` / `--muted` | `#f2fbf0` / `#b9dcc5` | Words / quieter words |
| `--action` | `#ffc02e` | The main button, amounts, the clock, where you are. Nothing else |

A ringing timer is the only white card in the app. There is no light theme.

## Type

Anek Bangla for both scripts. Five sizes (`--s` 16, `--m` 18, `--l` 22, `--xl` 26, `--title` 32-44px), plus the step (26-34px) and the clock (up to 128px).
Three weights: 400 to read, 600 to tap or find, 700 for titles, main buttons and the clock.
Bangla gets more line height, no tightening, slightly smaller step sizes.

## Words

- A step is one short line (under 110 letters). More than one amount goes in a list under it (`add`), small print in `note`.
- The heat and "Until golden" get an icon and a line each. A check that the chicken is cooked is never cut.
- Help text only where the name of a thing doesn't say enough. No instructions for what is plain to see.

## Screens

- **Cooking:** this step's video edge to edge, progress marks, the words, what to add, one big button. "7/13" opens all steps; Quit is a word, not only an X. While a timer counts, the clock leads.
  On short phones the video goes while an alarm rings.
- **Home:** the dish on the stove (or the first one) big, the others as square pictures, buttons in the bottom bar.
- **Recipe:** picture, name, then Ingredients or Steps as tabs. Full recipe or Bachelor: must-haves only, and each step lists only those. The main button stays at the bottom.
- **Panels** slide up from the bottom.

## Rules

- One yellow button per screen. Touch targets 48px or more, 60-72px while cooking.
- Swiping only looks around; it never marks a step done. "Start from here" does, and says so.
- Nothing is drawn over YouTube's player, and it is at least 200px tall.
- Motion says what changed (step slides, clock grows, tick draws). Reduced motion turns it off.

Shared links get their own picture (`public/og`, drawn by `npm run previews` from the real cooking screen with videos off, so no recipe photo is copied). A test fails if a recipe has none.
