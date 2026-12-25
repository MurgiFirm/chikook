import React, { useState } from 'react';
import { Check, ExternalLink, Play, RotateCcw, Share2, Trash2 } from 'lucide-react';
import { BUILTIN_RECIPES, type Recipe } from '../data/recipes';
import { useConfirmTap } from '../hooks/useConfirmTap';
import { useT } from '../i18n';
import type { Key } from '../i18n/strings';
import { cookUrl, goUp, homeUrl, navigate, recipeUrl } from '../router';
import { useCookingStore, useSteps } from '../store/cookingStore';
import { useRecipeStore } from '../store/recipeStore';
import Link from './Link';
import Picture from './Picture';
import SiteHeader from './SiteHeader';
import Strip, { StripKey } from './Strip';

const LINK_WORDS: Record<string, Key> = { 'Watch full video': 'watchFull', 'Written recipe': 'writtenRecipe' };

const Ingredients: React.FC<{ recipe: Recipe }> = ({ recipe }) => {
  const { t, pick, amount } = useT();
  const got = useCookingStore((s) => s.got[recipe.id]) ?? [];
  const toggle = useCookingStore((s) => s.toggleGot);
  const list = recipe.ingredients ?? [];
  if (!list.length) return null;
  return (
    <section className="ingredients" aria-labelledby="ingredients">
      <h2 id="ingredients">{t('ingredients')}</h2>
      {got.length > 0 && <p className="facts">{t('gotOf', { n: got.length, total: list.length })}</p>}
      <ul>
        {list.map((i) => (
          <li key={i.name}>
            <label>
              <input type="checkbox" checked={got.includes(i.name)} onChange={() => toggle(recipe.id, i.name)} />
              <span><span className="got">{pick(i.name, i.nameBn)}</span></span>
              <strong>{amount(i)}</strong>
            </label>
          </li>
        ))}
      </ul>
    </section>
  );
};

const Method: React.FC<{ recipe: Recipe }> = ({ recipe }) => {
  const { t, pick, digits, duration, heat } = useT();
  const steps = useSteps(recipe.id);
  const next = steps.findIndex((s) => !s.completed);
  return (
    <section className="method" aria-labelledby="method">
      <h2 id="method">{t('method')}</h2>
      <ol>
        {steps.map((s, i) => (
          <li key={s.id}>
            <Link
              href={cookUrl(recipe.id)}
              go={() => navigate(cookUrl(recipe.id), { step: i })}
              className={s.completed ? 'done' : undefined}
              aria-current={i === next && next > 0 ? 'step' : undefined}
            >
              <span className={`step-number ${s.stage ?? 'other'}`}>
                {s.completed ? <Check aria-label={t('stepDone')} /> : digits(i + 1)}
              </span>
              <span className="step-text">
                <span>{pick(s.description, s.descriptionBn)}</span>
                {s.doneWhen && (
                  <span className="step-more">
                    {t('doneWhen')}: {pick(s.doneWhen, s.doneWhenBn)}
                  </span>
                )}
                {(s.timerDuration || s.heat) && (
                  <span className="step-more">
                    {[s.timerDuration && duration(s.timerDuration, s.timerMax), s.heat && heat(s.heat)]
                      .filter(Boolean)
                      .join(' · ')}
                  </span>
                )}
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
};

/** Sends the link through the phone's share sheet, or copies it. */
const ShareButton: React.FC<{ recipe: Recipe }> = ({ recipe }) => {
  const { t, recipeName } = useT();
  const [note, setNote] = useState<Key | null>(null);
  const share = async () => {
    const url = location.origin + recipeUrl(recipe.id);
    try {
      if (navigator.share) return await navigator.share({ title: recipeName(recipe), url });
      await navigator.clipboard.writeText(url);
      setNote('linkCopied');
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') return; // they closed the share sheet
      setNote('shareFailed');
    }
    setTimeout(() => setNote(null), 4000);
  };
  return (
    <button type="button" className="btn" onClick={share}>
      <Share2 /> <span aria-live="polite">{t(note ?? 'share')}</span>
    </button>
  );
};

const RecipePage: React.FC<{ id: string }> = ({ id }) => {
  const { t, pick, recipeName, duration } = useT();
  const recipe = useRecipeStore((s) => s.recipes.find((r) => r.id === id));
  const deleteRecipe = useRecipeStore((s) => s.deleteRecipe);
  const resetRecipe = useCookingStore((s) => s.resetRecipe);
  const steps = useSteps(id);
  const [sureOver, startOver] = useConfirmTap(() => resetRecipe(id));
  const [sureDelete, remove] = useConfirmTap(() => {
    resetRecipe(id);
    deleteRecipe(id);
    goUp(homeUrl);
  });

  if (!recipe) {
    return (
      <>
        <SiteHeader back />
        <main className="page empty">
          <h1>{t('notFound')}</h1>
          <p>{t('notFoundHelp')}</p>
          <Link href={homeUrl} className="btn">{t('home')}</Link>
        </main>
      </>
    );
  }

  const done = steps.filter((s) => s.completed).length;
  const finished = done === steps.length;
  const next = steps.findIndex((s) => !s.completed);
  const timed = steps.reduce((sum, s) => sum + (s.timerDuration ?? 0), 0);
  const facts = [
    recipe.servings && t('serves', { n: recipe.servings }),
    recipe.prepTime && t('prep', { n: recipe.prepTime }),
    recipe.soakTime && t('soak', { n: pick(recipe.soakTime, recipe.soakTimeBn) }),
    t('steps', { n: steps.length }),
    timed > 0 && t('timed', { time: duration(timed) }),
  ].filter(Boolean);
  // Only the app's own recipes open on someone else's phone.
  const shareable = BUILTIN_RECIPES.some((r) => r.id === id);

  return (
    <>
      <SiteHeader back />
      <main className="page">
        <div className="recipe-top">
          <Picture recipe={recipe} large />
          <div className="recipe-about">
            <h1>{recipeName(recipe)}</h1>
            <p className="lead">{pick(recipe.description, recipe.descriptionBn)}</p>
            <Strip steps={recipe.steps} done={steps.filter((s) => s.completed).map((s) => s.id)} />
            <StripKey steps={recipe.steps} />
            <p className="facts">{facts.join(' · ')}</p>
            {done > 0 && (
              <p className="progress">
                {t('doneOf', { n: done, total: steps.length })}
                <button type="button" onClick={startOver}>
                  <RotateCcw /> {t(sureOver ? 'tapAgain' : 'startOver')}
                </button>
              </p>
            )}
          </div>
        </div>

        <div className="recipe-go">
          {shareable && <ShareButton recipe={recipe} />}
          <button
            type="button"
            className="btn main"
            onClick={() => {
              if (finished) resetRecipe(id);
              navigate(cookUrl(id));
            }}
          >
            <Play />
            {finished ? t('cookAgain') : done > 0 ? t('continueAt', { n: next + 1 }) : t('startCooking')}
          </button>
        </div>

        <div className="recipe-body">
          <Ingredients recipe={recipe} />
          <Method recipe={recipe} />
        </div>

        <footer className="recipe-end">
          {recipe.credit && (
            <>
              <p>{t(recipe.video ? 'credit' : 'recipeBy', { name: recipe.credit.name })}</p>
              <p className="links">
                {recipe.credit.links.map((link) => (
                  <a key={link.url} href={link.url} target="_blank" rel="noreferrer">
                    {LINK_WORDS[link.label] ? t(LINK_WORDS[link.label]) : link.label} <ExternalLink aria-hidden="true" />
                  </a>
                ))}
              </p>
            </>
          )}
          <p className="recipe-tools">
            <button type="button" className="btn small" onClick={remove}>
              <Trash2 /> {t(sureDelete ? 'tapAgain' : 'deleteRecipe')}
            </button>
          </p>
        </footer>
      </main>
    </>
  );
};

export default RecipePage;
