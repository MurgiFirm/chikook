# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Home cooks making Bangladeshi chicken dishes, in two situations:

- **Choosing**, in a browser on a phone or computer: what to make, how long it takes, what to buy.
- **Cooking**, with the phone propped on the counter: wet or oily hands, a noisy extractor fan, glances of about a second, often more than one thing on the heat.

## Product Purpose

Help someone pick a chicken dish and cook it to the end without losing their place or a timer.
The website helps you choose; the installed app helps you cook.

## Positioning

Each written step plays the matching seconds of the original cook's video, and every timed step
can run as its own named timer alongside others.

## Operating Context

- Static site on GitHub Pages, installable as a PWA. No server, no accounts.
- Recipes, progress, timers and settings live in the browser.
- Kitchens with patchy connectivity: everything but the videos must work offline.
- A web app cannot promise to ring while a phone is locked. The interface says so.

## Capabilities and Constraints

- Built-in recipes plus import by JSON; progress per recipe; several timers that survive a reload;
  one-step cook mode and a full step list; keep-screen-on; one look.
- Every recipe gets its own shareable link.
- Interface and steps in English and Bangla with a switch. Bangla needs proofreading by a Bangla speaker.
- Chicken only, from the Banglar Rannaghor YouTube channel.
- Credit and link the original; embed video, never download it; steps in our own words; no copied photos;
  no bulk copying of their site. Never invent an amount or time. Keep the source's doneness checks.
- Dish pictures are YouTube's own pictures of the recipe videos, loaded from YouTube.
- A step's video shows only that step's part: no bar for the whole video, and nothing drawn over the player.

## Brand Commitments

- Name: the app calls itself ChefTimer (one line in `src/brand.ts`); the repository is Chikook. The choice is still open.
- Look "Banana leaf", picked by the owner on 2026-12-25: deep green, light words, one marigold yellow. See DESIGN.md.
- What the owner disliked before it: too much to look at, feeling like a website, awkward while cooking.

## Evidence on Hand

- Five published recipes. The owner confirmed the creator's permission (issue #13).
- Per-step video clip times for all five.
- No own photography, testimonials, ratings or usage numbers. None may be invented.

## Product Principles

0. Phone first. The computer layout only has to work.
1. The cooking screen answers "what now, and how long" at a glance.
2. One thumb, imprecise: big targets, nothing important behind small gestures.
3. Say what the source says, and say when it says nothing.
4. The creator is visible wherever their work is.
5. Offline and interrupted are normal, not errors.

## Accessibility & Inclusion

48px touch targets or larger while cooking, readable text, works with a screen reader and keyboard,
respects reduced motion, no information carried by colour or sound alone.
