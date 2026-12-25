import React, { useEffect, useState } from 'react';
import { CircleAlert, Copy, Plus } from 'lucide-react';
import { EXAMPLE_RECIPE_JSON } from '../data/recipes';
import { validateRecipe } from '../data/validateRecipe';
import { useT } from '../i18n';
import { navigate, recipeUrl } from '../router';
import { useCookingStore } from '../store/cookingStore';
import { useRecipeStore } from '../store/recipeStore';
import Sheet from './Sheet';
import Strip from './Strip';

const RecipeImport: React.FC = () => {
  const { t, recipeName, duration } = useT();
  const { importRecipe, recipes } = useRecipeStore();
  const resetRecipe = useCookingStore((s) => s.resetRecipe);
  const [json, setJson] = useState('');
  // The text as it was when typing last paused; only that gets checked.
  const [settled, setSettled] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const id = setTimeout(() => setSettled(json), 500);
    return () => clearTimeout(id);
  }, [json]);

  const check = () => {
    try {
      return validateRecipe(JSON.parse(json));
    } catch {
      return { ok: false, error: t('importBroken') } as const;
    }
  };
  const result = json.trim() && settled === json ? check() : null;
  const recipe = result?.ok ? result.recipe : null;
  const old = recipe && recipes.find((r) => r.id === recipe.id);
  const timed = recipe?.steps.reduce((sum, s) => sum + (s.timerDuration ?? 0), 0) ?? 0;

  const save = () => {
    if (!recipe) return;
    // Ticks and timers belong to the old steps.
    if (old && JSON.stringify(old.steps) !== JSON.stringify(recipe.steps)) resetRecipe(recipe.id);
    importRecipe(recipe);
    navigate(recipeUrl(recipe.id), { replace: true });
  };

  return (
    <Sheet title={t('addRecipe')}>
      <label className="field">
        {t('importHelp')}
        <textarea
          rows={9}
          spellCheck={false}
          value={json}
          onChange={(e) => setJson(e.target.value)}
          aria-label={t('importLabel')}
          aria-invalid={!!result && !result.ok}
          aria-describedby="import-result"
        />
      </label>

      <div id="import-result" role="status">
        {result && !result.ok && (
          <p className="import-error">
            <CircleAlert aria-hidden="true" /> {result.error}
          </p>
        )}
        {recipe && (
          <div className="import-found">
            <strong>{recipeName(recipe)}</strong>
            <Strip steps={recipe.steps} />
            <span>
              {t('steps', { n: recipe.steps.length })}
              {timed > 0 && ` · ${t('timed', { time: duration(timed) })}`}
            </span>
            {old && <span>{t('importReplaces')}</span>}
          </div>
        )}
      </div>

      <button type="button" className="btn main" disabled={!recipe} onClick={save}>
        <Plus /> {t('saveAndCook')}
      </button>

      <details>
        <summary>{t('importExample')}</summary>
        <button
          type="button"
          className="btn small"
          onClick={async () => {
            await navigator.clipboard.writeText(EXAMPLE_RECIPE_JSON);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
          }}
        >
          <Copy /> <span aria-live="polite">{t(copied ? 'copied' : 'copy')}</span>
        </button>
        <pre tabIndex={0} aria-label={t('importExample')}>{EXAMPLE_RECIPE_JSON}</pre>
      </details>
    </Sheet>
  );
};

export default RecipeImport;
