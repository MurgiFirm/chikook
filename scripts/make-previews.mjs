/**
 * Draws the pictures chat apps show for a shared link: public/og/home.jpg and one per recipe.
 * Run `npm run previews` after adding or renaming a recipe, or changing the cooking screen.
 * Needs Google Chrome. The screens are the real app with videos off, so no recipe photo is copied.
 */
import { mkdirSync, readFileSync } from 'node:fs';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';

const server = await createServer({ server: { port: 5188 }, logLevel: 'error' });
await server.listen();
const site = server.resolvedUrls.local[0];
const { BUILTIN_RECIPES } = await server.ssrLoadModule('/src/data/recipes.ts');
const { APP_NAME } = await server.ssrLoadModule('/src/brand.ts');
const browser = await chromium.launch({ channel: 'chrome' });

/** The cooking screen at one step; with a timer, most of the way through its real time. */
async function screen(recipe, step, withTimer) {
  const context = await browser.newContext({ viewport: { width: 390, height: 640 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  await context.addInitScript(
    ({ id, dish, before, step, withTimer }) => {
      const save = (key, state, version) => localStorage.setItem(key, JSON.stringify({ state, version }));
      save('settings', { lang: 'en', timerTipSeen: true, installOffered: true, showClips: false }, 0);
      save('cooking-storage', { progress: { [id]: before }, got: {}, bachelor: [] }, 1);
      const left = Math.round(step.timerDuration * 0.7) + 24;
      const timer = { id: `${id}:${step.id}`, recipeId: id, stepId: step.id, dish, label: '', duration: step.timerDuration, status: 'running', endsAt: Date.now() + left * 1000, remaining: left };
      if (withTimer) save('timers', { timers: [timer] }, 0);
    },
    { id: recipe.id, dish: recipe.name, before: recipe.steps.filter((s) => s.id < step.id).map((s) => s.id), step, withTimer },
  );
  const page = await context.newPage();
  await page.goto(`${site}r/${recipe.id}/#cook`);
  await page.waitForSelector('.cook');
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1500);
  const png = await page.screenshot();
  await context.close();
  return `data:image/png;base64,${png.toString('base64')}`;
}

/** The long cook, not the marinating. */
const mainStep = (recipe) => {
  const cooking = recipe.steps.filter((s) => s.stage !== 'prepare');
  return cooking.reduce((a, b) => ((b.timerDuration ?? 0) > (a.timerDuration ?? 0) ? b : a));
};

const icon = readFileSync('public/icon.svg', 'utf8');
const veins = Array.from({ length: 26 }, (_, i) => {
  const x = -60 + i * 56;
  return `<path d="M${x} 330 Q${x + 90} 170 ${x + 250} -40 M${x} 330 Q${x + 90} 490 ${x + 250} 700"/>`;
}).join('');
const leaf = `<svg class="leaf" viewBox="0 0 1400 660"><defs><clipPath id="l"><path d="M0 330 C180 20 760 -60 1400 330 C760 720 180 640 0 330Z"/></clipPath></defs>
<g clip-path="url(#l)"><rect width="1400" height="660" fill="#1d6a45"/><rect y="330" width="1400" height="330" fill="#195d3d"/>
<g fill="none" stroke="#2b8257" stroke-width="5">${veins}</g><path d="M0 330H1400" stroke="#7fc08f" stroke-width="13"/></g></svg>`;

const card = ({ title, bn, line, phones, size }) => `<!doctype html><html lang="en"><head><style>
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;overflow:hidden;position:relative;background:#0c3524;color:#f2fbf0;font-family:'Anek Bangla Variable'}
.leaf{position:absolute;width:1180px;left:470px;top:20px;transform:rotate(-38deg)}
.words{position:absolute;left:64px;top:0;height:630px;width:${phones.length > 1 ? 460 : 660}px;display:flex;flex-direction:column;justify-content:center}
.brand{position:absolute;top:50px;left:0;display:flex;align-items:center;gap:14px;font-size:36px;font-weight:700}
.brand svg{width:64px;height:64px;margin-left:-8px}
h1{font-size:${size}px;line-height:.98;font-weight:750;font-stretch:80%;letter-spacing:-.015em;text-wrap:balance;margin-top:56px}
.bn{color:#ffc02e;font-size:50px;font-weight:650;line-height:1.35;margin-top:14px}
p{font-size:34px;line-height:1.25;color:#d5eedc;margin-top:20px;text-wrap:balance}
.phone{position:absolute;width:326px;border:9px solid #04150e;border-radius:52px;overflow:hidden;background:#0c3524;box-shadow:0 0 0 2px #3f7d5e,0 28px 50px #04150e99}
.phone img{display:block;width:100%}
.a{left:812px;top:64px;transform:rotate(4deg)}
.two .phone{width:304px}
.two .a{left:540px;top:112px;transform:rotate(-4deg)}
.two .b{left:866px;top:42px;transform:rotate(4deg)}
</style></head><body class="${phones.length > 1 ? 'two' : ''}">${leaf}
<div class="words"><div class="brand">${icon}${APP_NAME}</div><h1>${title}</h1>${bn ? `<div class="bn" lang="bn">${bn}</div>` : ''}<p>${line}</p></div>
${phones.map((src, i) => `<div class="phone ${'ab'[i]}"><img src="${src}"></div>`).join('')}</body></html>`;

mkdirSync('public/og', { recursive: true });
const context = await browser.newContext({ viewport: { width: 1200, height: 630 } });
async function draw(file, options) {
  const page = await context.newPage();
  await page.goto(site); // for the app's own font
  await page.waitForSelector('main');
  await page.evaluate((html) => {
    const next = new DOMParser().parseFromString(html, 'text/html');
    document.querySelectorAll('style').forEach((s) => { if (!s.textContent.includes('@font-face')) s.remove(); });
    document.head.append(...next.head.children);
    document.body.className = next.body.className;
    document.body.replaceChildren(...next.body.childNodes);
  }, card(options));
  await page.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map((i) => i.decode())]));
  await page.waitForTimeout(400);
  await page.screenshot({ path: `public/og/${file}.jpg`, type: 'jpeg', quality: 88 });
  await page.close();
  console.log(`public/og/${file}.jpg`);
}

const step = (id, n) => { const recipe = BUILTIN_RECIPES.find((r) => r.id === id); return [recipe, recipe.steps.find((s) => s.id === n)]; };
await Promise.all([
  Promise.all([screen(...step('br-village-chicken-curry', 4), false), screen(...step('br-one-pan-chicken-curry', 5), true)]).then((phones) =>
    draw('home', { title: 'Cook chicken with your hands full', line: 'One step at a time, with video and timers.', phones, size: 98 }),
  ),
  ...BUILTIN_RECIPES.map(async (recipe) =>
    draw(recipe.id, {
      title: recipe.name,
      bn: recipe.nameBn,
      line: `${recipe.steps.length} steps with video and timers.${recipe.credit ? `<br>Recipe by ${recipe.credit.name}.` : ''}`,
      phones: [await screen(recipe, mainStep(recipe), Boolean(mainStep(recipe).timerDuration))],
      size: 104,
    }),
  ),
]);
await browser.close();
await server.close();
