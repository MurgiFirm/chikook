import React from 'react';
import { Download, Plus, RotateCcw } from 'lucide-react';
import type { Recipe } from '../data/recipes';
import { useT } from '../i18n';
import { useInstall } from '../install';
import { openPanel, recipeUrl } from '../router';
import { useCookingStore } from '../store/cookingStore';
import { useRecipeStore } from '../store/recipeStore';
import Link from './Link';
import Picture from './Picture';
import SiteHeader from './SiteHeader';
import Strip, { StripKey } from './Strip';

/** How far a recipe is: the step to do next, or nothing if it isn't being cooked. */
const nextStep = (recipe: Recipe, done: number[] = []) => {
  const next = recipe.steps.findIndex((s) => !done.includes(s.id));
  return next > 0 ? next + 1 : null;
};

const Facts: React.FC<{ recipe: Recipe; at: number | null }> = ({ recipe, at }) => {
  const { t, duration } = useT();
  const total = recipe.steps.length;
  const timed = recipe.steps.reduce((sum, s) => sum + (s.timerDuration ?? 0), 0);
  if (at) return <span className="facts now">{t('continueAt', { n: at })}</span>;
  return (
    <span className="facts">
      {t('steps', { n: total })}
      {timed > 0 && ` · ${t('timed', { time: duration(timed) })}`}
    </span>
  );
};

const Home: React.FC = () => {
  const { t, pick, recipeName } = useT();
  const { recipes, hidden, restoreBuiltins } = useRecipeStore();
  const { how, install } = useInstall();
  const progress = useCookingStore((s) => s.progress);

  // What is on the stove comes first.
  const list = recipes
    .map((recipe) => ({ recipe, done: progress[recipe.id] ?? [], at: nextStep(recipe, progress[recipe.id]) }))
    .sort((a, b) => Number(!!b.at) - Number(!!a.at));
  const [first, ...rest] = list;
  const cooks = [...new Set(recipes.flatMap((r) => r.credit?.name ?? []))];

  return (
    <>
      <SiteHeader />
      <main className="page">
        <h1>{t('whatCooking')}</h1>
        <p className="lead">{t('intro')}</p>

        {first ? (
          <Link href={recipeUrl(first.recipe.id)} className="feature">
            <Picture recipe={first.recipe} large />
            <span className="feature-text">
              <h2>{recipeName(first.recipe)}</h2>
              <span className="about">{pick(first.recipe.description, first.recipe.descriptionBn)}</span>
              <Strip steps={first.recipe.steps} done={first.done} />
              <StripKey steps={first.recipe.steps} />
              <Facts recipe={first.recipe} at={first.at} />
            </span>
          </Link>
        ) : (
          <div className="empty">
            <h2>{t('noRecipes')}</h2>
            <p>{t('noRecipesHelp')}</p>
          </div>
        )}

        {rest.length > 0 && (
          <ul className="dishes">
            {rest.map(({ recipe, done, at }) => (
              <li key={recipe.id}>
                <Link href={recipeUrl(recipe.id)} className="dish">
                  <Picture recipe={recipe} />
                  <h2>{recipeName(recipe)}</h2>
                  <Strip steps={recipe.steps} done={done} />
                  <Facts recipe={recipe} at={at} />
                </Link>
              </li>
            ))}
          </ul>
        )}

        <div className="home-actions">
          <button type="button" className="btn" onClick={() => openPanel('import')}>
            <Plus /> {t('addRecipe')}
          </button>
          {how === 'ask' && (
            <button type="button" className="btn" onClick={install}>
              <Download /> {t('install')}
            </button>
          )}
          {hidden.length > 0 && (
            <button type="button" className="btn" onClick={restoreBuiltins}>
              <RotateCcw /> {t('restore')}
            </button>
          )}
        </div>
        {cooks.length > 0 && <p className="credit-line">{t('recipesBy', { name: cooks.join(', ') })}</p>}
      </main>
    </>
  );
};

export default Home;
