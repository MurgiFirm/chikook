import React from 'react';
import { ChevronRight, Flame, RotateCcw } from 'lucide-react';
import type { Recipe } from '../data/recipes';
import { useT } from '../i18n';
import { cookUrl, navigate, recipeUrl } from '../router';
import { useCookingStore } from '../store/cookingStore';
import { useRecipeStore } from '../store/recipeStore';
import Dock from './Dock';
import Link from './Link';
import Picture from './Picture';
import Progress from './Progress';

/** The step to do next, counted from 0, or null if the recipe isn't being cooked. */
const nextStep = (recipe: Recipe, done: number[] = []) => {
  const next = recipe.steps.findIndex((s) => !done.includes(s.id));
  return next > 0 ? next : null;
};

const Home: React.FC = () => {
  const { t, pick, recipeName } = useT();
  const { recipes, hidden, restoreBuiltins } = useRecipeStore();
  const progress = useCookingStore((s) => s.progress);

  // What is on the stove comes first.
  const list = recipes
    .map((recipe) => ({ recipe, done: progress[recipe.id] ?? [], at: nextStep(recipe, progress[recipe.id]) }))
    .sort((a, b) => Number(b.at !== null) - Number(a.at !== null));
  const [first, ...rest] = list;
  const cooks = [...new Set(recipes.flatMap((r) => r.credit?.name ?? []))];
  const cooking = first?.at ?? null;

  return (
    <>
      <main className="home">
        <h1 className="sr-only">{t('whatCooking')}</h1>
        {first ? (
          <section className="hero">
            <Link href={recipeUrl(first.recipe.id)} className="hero-dish">
              <Picture recipe={first.recipe} large />
              <h2>{recipeName(first.recipe)}</h2>
              {cooking === null && <span className="about">{pick(first.recipe.description, first.recipe.descriptionBn)}</span>}
            </Link>
            {cooking !== null ? (
              <>
                <Progress total={first.recipe.steps.length} done={first.recipe.steps.map((s) => first.done.includes(s.id))} current={cooking} />
                <button type="button" className="btn main" onClick={() => navigate(cookUrl(first.recipe.id))}>
                  <Flame /> {t('continueAt', { n: cooking + 1 })}
                </button>
              </>
            ) : (
              <Link href={recipeUrl(first.recipe.id)} className="btn main">{t('cookThis')} <ChevronRight /></Link>
            )}
          </section>
        ) : (
          <div className="empty">
            <h2>{t('noRecipes')}</h2>
            <p>{t('noRecipesHelp')}</p>
          </div>
        )}

        {rest.length > 0 && (
          <section className="more" aria-labelledby="more">
            <h2 id="more">{t('moreDishes')}</h2>
            <ul className="dishes">
              {rest.map(({ recipe, at }) => (
                <li key={recipe.id}>
                  <Link href={recipeUrl(recipe.id)} className="dish">
                    <Picture recipe={recipe} />
                    <h3>{recipeName(recipe)}</h3>
                    {at === null ? (
                      <span>{t('steps', { n: recipe.steps.length })}</span>
                    ) : (
                      <span className="now">{t('stepOf', { n: at + 1, total: recipe.steps.length })}</span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {hidden.length > 0 && (
          <button type="button" className="btn small" onClick={restoreBuiltins}>
            <RotateCcw /> {t('restore')}
          </button>
        )}
        {cooks.length > 0 && <p className="credit-line">{t('recipesBy', { name: cooks.join(', ') })}</p>}
        <Dock />
      </main>
    </>
  );
};

export default Home;
