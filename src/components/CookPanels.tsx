import React, { useEffect } from 'react';
import { Settings } from 'lucide-react';
import type { Recipe } from '../data/recipes';
import { useT } from '../i18n';
import { closePanel, goUp, openPanel, recipeUrl } from '../router';
import { useCookingStore } from '../store/cookingStore';
import Method from './Method';
import Sheet from './Sheet';

/** Every step, to jump to one. Opens at the one being cooked. */
export const StepsPanel: React.FC<{ recipe: Recipe; go: (index: number) => void }> = ({ recipe, go }) => {
  const { t } = useT();
  useEffect(() => {
    document.querySelector('.sheet [aria-current]')?.scrollIntoView({ block: 'center' });
  }, []);
  return (
    <Sheet title={t('allSteps')}>
      <Method
        recipe={recipe}
        go={(i) => {
          go(i);
          closePanel();
        }}
      />
      <button type="button" className="btn" onClick={() => openPanel('settings')}>
        <Settings /> {t('settings')}
      </button>
    </Sheet>
  );
};

/** Leaving halfway: come back to this step later, or be done with it. */
export const QuitPanel: React.FC<{ recipe: Recipe; next: number }> = ({ recipe, next }) => {
  const { t } = useT();
  const resetRecipe = useCookingStore((s) => s.resetRecipe);
  const leave = () => goUp(recipeUrl(recipe.id));
  return (
    <Sheet title={t('quitTitle')}>
      <div className="quit-ways">
        <button type="button" className="btn main" onClick={leave}>{t('savePlace')}</button>
        <p>{t('savePlaceHelp', { n: next + 1 })}</p>
        <button
          type="button"
          className="btn"
          onClick={() => {
            resetRecipe(recipe.id);
            leave();
          }}
        >
          {t('endCook')}
        </button>
        <p>{t('endCookHelp')}</p>
      </div>
    </Sheet>
  );
};
