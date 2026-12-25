import React, { useState } from 'react';
import { ArrowLeft, ExternalLink, Flame, RotateCcw, Share2, Trash2 } from 'lucide-react';
import { BUILTIN_RECIPES, type Ingredient, type Recipe } from '../data/recipes';
import { useConfirmTap } from '../hooks/useConfirmTap';
import { useT } from '../i18n';
import type { Key } from '../i18n/strings';
import { cookUrl, goUp, homeUrl, navigate, recipeUrl } from '../router';
import { useCookingStore, useSteps } from '../store/cookingStore';
import { useRecipeStore } from '../store/recipeStore';
import Link from './Link';
import Method from './Method';
import Picture from './Picture';
import Progress from './Progress';

const LINK_WORDS: Record<string, Key> = { 'Watch full video': 'watchFull', 'Written recipe': 'writtenRecipe' };

/** "chicken, curry cut": what to buy first, the details after it and quieter. */
const Name: React.FC<{ text: string }> = ({ text }) => {
  const at = text.search(/[,(]/);
  if (at < 0) return <span className="got">{text}</span>;
  return (
    <>
      <span className="got">{text.slice(0, at).trim()}</span>, <small>{text.slice(at + 1).replace(/[()]/g, '').trim()}</small>
    </>
  );
};

const Ingredients: React.FC<{ recipe: Recipe }> = ({ recipe }) => {
  const { t, pick, amount, digits } = useT();
  const got = useCookingStore((s) => s.got[recipe.id]) ?? [];
  const toggle = useCookingStore((s) => s.toggleGot);
  const bachelor = useCookingStore((s) => s.bachelor.includes(recipe.id));
  const setBachelor = useCookingStore((s) => s.setBachelor);
  const all = recipe.ingredients ?? [];
  const must = all.filter((i) => !i.skipAt);
  const nice = all.filter((i) => i.skipAt);
  const shown = bachelor ? must : all;
  const ready = shown.filter((i) => got.includes(i.name)).length;
  const list = (items: Ingredient[]) => (
    <ul>
      {items.map((i) => (
        <li key={i.name}>
          <label>
            <input type="checkbox" checked={got.includes(i.name)} onChange={() => toggle(recipe.id, i.name)} />
            <span><Name text={pick(i.name, i.nameBn)} /></span>
            <strong>{amount(i)}</strong>
          </label>
        </li>
      ))}
    </ul>
  );
  return (
    <div className="ingredients">
      {nice.length > 0 && (
        <>
          <fieldset className="version">
            <legend className="sr-only">{t('version')}</legend>
            {[false, true].map((on) => (
              <label key={String(on)}>
                <input type="radio" name="version" checked={bachelor === on} onChange={() => setBachelor(recipe.id, on)} />
                {t(on ? 'bachelor' : 'fullRecipe')}
              </label>
            ))}
          </fieldset>
          {bachelor && <p className="version-help">{t('bachelorHelp', { n: must.length, total: all.length })}</p>}
        </>
      )}
      <div className="list-head">
        <h2>{t(nice.length > 0 ? 'mustHave' : 'ingredients')}</h2>
        <p aria-live="polite" aria-label={t('gotOf', { n: ready, total: shown.length })}>{digits(`${ready}/${shown.length}`)}</p>
      </div>
      {list(must)}
      {nice.length > 0 && !bachelor && (
        <>
          <div className="list-head">
            <h2>{t('niceToHave')}</h2>
            <p>{t('niceHelp')}</p>
          </div>
          {list(nice)}
        </>
      )}
    </div>
  );
};

type Tab = 'ingredients' | 'method';

/** What to have ready, or what to do: one at a time. Arrow keys move between the two. */
const Tabs: React.FC<{ recipe: Recipe; first: Tab }> = ({ recipe, first }) => {
  const { t } = useT();
  const tabs: Tab[] = recipe.ingredients?.length ? ['ingredients', 'method'] : ['method'];
  const [open, setOpen] = useState<Tab>(tabs.includes(first) ? first : 'method');
  const move = (e: React.KeyboardEvent) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const other = tabs.find((x) => x !== open);
    if (!other) return;
    setOpen(other);
    document.getElementById(`tab-${other}`)?.focus();
  };
  return (
    <>
      <div className="tabs" role="tablist" onKeyDown={move}>
        {tabs.map((x) => (
          <button
            key={x}
            id={`tab-${x}`}
            type="button"
            role="tab"
            aria-selected={x === open}
            aria-controls="tab-panel"
            tabIndex={x === open ? 0 : -1}
            onClick={() => setOpen(x)}
          >
            {t(x)}
          </button>
        ))}
      </div>
      <div id="tab-panel" role="tabpanel" aria-labelledby={`tab-${open}`}>
        {open === 'method' ? <Method recipe={recipe} /> : <Ingredients recipe={recipe} />}
      </div>
    </>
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
    <>
      <button type="button" className="icon-btn" onClick={share} aria-label={t('share')}><Share2 /></button>
      <span role="status">{note && <span className="snack">{t(note)}</span>}</span>
    </>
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
      <main className="empty not-found">
        <h1>{t('notFound')}</h1>
        <p>{t('notFoundHelp')}</p>
        <Link href={homeUrl} className="btn main">{t('home')}</Link>
      </main>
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
    timed > 0 && t('timed', { time: duration(timed) }),
  ].filter(Boolean);
  // Only the app's own recipes open on someone else's phone.
  const shareable = BUILTIN_RECIPES.some((r) => r.id === id);

  return (
    <main className="recipe">
      <div className="recipe-picture">
        <Picture recipe={recipe} large />
        <Link href={homeUrl} go={() => goUp(homeUrl)} className="icon-btn" aria-label={t('home')}><ArrowLeft /></Link>
        {shareable && <ShareButton recipe={recipe} />}
      </div>

      <div className="recipe-inside">
        <h1>{recipeName(recipe)}</h1>
        <p className="about">{pick(recipe.description, recipe.descriptionBn)}</p>
        {facts.length > 0 && (
          <p className="facts">{facts.join(' · ')}</p>
        )}

        <Tabs recipe={recipe} first={done > 0 ? 'method' : 'ingredients'} />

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
            {done > 0 && (
              <button type="button" className="btn small" onClick={startOver}>
                <RotateCcw /> {t(sureOver ? 'tapAgain' : 'startOver')}
              </button>
            )}
            <button type="button" className="btn small" onClick={remove}>
              <Trash2 /> {t(sureDelete ? 'tapAgain' : 'deleteRecipe')}
            </button>
          </p>
        </footer>
      </div>

      <div className="recipe-go">
        {done > 0 && !finished && <Progress total={steps.length} done={steps.map((s) => s.completed)} current={next} />}
        <button
          type="button"
          className="btn main"
          onClick={() => {
            if (finished) resetRecipe(id);
            navigate(cookUrl(id));
          }}
        >
          <Flame />
          {finished ? t('cookAgain') : done > 0 ? t('continueAt', { n: next + 1 }) : t('startCooking')}
        </button>
      </div>
    </main>
  );
};

export default RecipePage;
