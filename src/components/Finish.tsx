import React from 'react';
import { RotateCcw } from 'lucide-react';
import type { Recipe } from '../data/recipes';
import { useT } from '../i18n';
import { homeUrl } from '../router';
import { useCookingStore } from '../store/cookingStore';
import Link from './Link';
import Picture from './Picture';

/** Shown once every step is ticked. */
const Finish: React.FC<{ recipe: Recipe }> = ({ recipe }) => {
  const { t, recipeName } = useT();
  const resetRecipe = useCookingStore((s) => s.resetRecipe);
  return (
    <div className="cook-body cook-finished">
      <Picture recipe={recipe} large />
      <div className="cook-text" role="status">
        <p className="cook-step">{t('ready', { name: recipeName(recipe) })}</p>
        <p className="cook-when">{t('enjoy')}</p>
      </div>
      <div className="cook-nav">
        <button type="button" className="cook-back" onClick={() => resetRecipe(recipe.id)} aria-label={t('cookAgain')}>
          <RotateCcw />
        </button>
        <Link href={homeUrl} className="cook-next">{t('home')}</Link>
      </div>
    </div>
  );
};

export default Finish;
