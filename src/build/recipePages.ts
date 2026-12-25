import type { Plugin } from 'vite';
import { APP_NAME } from '../brand';
import type { Recipe, RecipeStep } from '../data/recipes';

const SITE = 'https://murgifirm.github.io';
const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

export const recipePath = (recipe: Recipe) => `r/${encodeURIComponent(recipe.id)}/`;

/** A whole step in one paragraph: the app shows what to add as a list. */
const stepText = (s: RecipeStep) =>
  [s.description, s.add && `${s.add.map((i) => [i.amount, i.name].filter(Boolean).join(' ')).join(', ')}.`, s.note].filter(Boolean).join(' ');

/** What search engines and chat apps read about a recipe. Says only what the recipe says. */
export function recipeHead(recipe: Recipe, url: string): string {
  const image = recipe.video && `https://i.ytimg.com/vi/${recipe.video.youtubeId}/hqdefault.jpg`;
  const about = [recipe.description, recipe.credit && `Recipe by ${recipe.credit.name}.`].filter(Boolean).join(' ');
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Recipe',
    name: recipe.name,
    description: about,
    image,
    author: recipe.credit && { '@type': 'Person', name: recipe.credit.name },
    recipeYield: recipe.servings,
    recipeIngredient: recipe.ingredients?.map((i) => [i.amount, i.name].filter(Boolean).join(' ')),
    recipeInstructions: recipe.steps.map((s) => ({ '@type': 'HowToStep', text: stepText(s) })),
  };
  const og = { type: 'article', title: recipe.name, description: about, url, image, site_name: APP_NAME };
  return [
    `<link rel="canonical" href="${escape(url)}" />`,
    ...Object.entries(og).flatMap(([k, v]) => (v ? [`<meta property="og:${k}" content="${escape(v)}" />`] : [])),
    '<meta name="twitter:card" content="summary_large_image" />',
    `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`,
  ].join('\n    ');
}

export function recipePage(html: string, recipe: Recipe, base: string): string {
  const about = `${recipe.description}${recipe.credit ? ` Recipe by ${recipe.credit.name}.` : ''}`;
  return html
    .replace(/<title>.*?<\/title>/, () => `<title>${escape(recipe.name)} | ${APP_NAME}</title>`)
    .replace(/<meta name="description"[^>]*>/, () => `<meta name="description" content="${escape(about)}" />`)
    .replace('</head>', () => `  ${recipeHead(recipe, SITE + base + recipePath(recipe))}\n  </head>`);
}

/** GitHub Pages only serves files, so every recipe gets one, and unknown addresses open the app. */
export function recipePages(recipes: Recipe[]): Plugin {
  let base = '/';
  return {
    name: 'recipe-pages',
    enforce: 'post',
    configResolved: (config) => void (base = config.base),
    transformIndexHtml: (html) => html.replaceAll('%APP_NAME%', APP_NAME),
    generateBundle: {
      order: 'post',
      handler(_, bundle) {
        const index = bundle['index.html'];
        if (index?.type !== 'asset') this.error('index.html is missing from the build');
        const html = String(index.source);
        for (const recipe of recipes) {
          this.emitFile({ type: 'asset', fileName: `${recipePath(recipe)}index.html`, source: recipePage(html, recipe, base) });
        }
        this.emitFile({ type: 'asset', fileName: '404.html', source: html });
      },
    },
  };
}
