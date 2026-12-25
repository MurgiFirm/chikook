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

Anek Bangla for both scripts. Step 27-36px, clock up to 128px, main button 24px, nothing under 15px.
Bangla gets more line height, no tightening, slightly smaller sizes.

## Screens

- **Cooking:** this step's video edge to edge, progress marks, the words, one big button. "Step 7 of 13" opens all steps; Quit is a word, not only an X. While a timer counts, the clock leads.
  On short phones the peek at the next step goes first; while an alarm rings, the video goes too.
- **Home:** the dish on the stove (or the first one) big, the others as square pictures, buttons in the bottom bar.
- **Recipe:** picture, name, then Ingredients or Steps as tabs. Full recipe or Bachelor: must-haves only, and each step says what to leave out. The main button stays at the bottom.
- **Panels** slide up from the bottom.

## Rules

- One yellow button per screen. Touch targets 48px or more, 60-72px while cooking.
- Swiping only looks around; it never marks a step done. "Start from here" does, and says so.
- Nothing is drawn over YouTube's player, and it is at least 200px tall.
- Motion says what changed (step slides, clock grows, tick draws). Reduced motion turns it off.
