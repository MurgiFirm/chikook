import React from 'react';
import { Download, RotateCcw } from 'lucide-react';
import type { Recipe } from '../data/recipes';
import { useT } from '../i18n';
import { useInstall } from '../install';
import { homeUrl } from '../router';
import { useCookingStore } from '../store/cookingStore';
import { useSettingsStore } from '../store/settingsStore';
import Link from './Link';
import Picture from './Picture';

/** Shown once every step is ticked. */
const Finish: React.FC<{ recipe: Recipe }> = ({ recipe }) => {
  const { t, recipeName } = useT();
  const resetRecipe = useCookingStore((s) => s.resetRecipe);
  const { how, install } = useInstall();
  const offered = useSettingsStore((s) => s.installOffered);
  const seeOffer = useSettingsStore((s) => s.seeInstallOffer);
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
      {!offered && (how === 'ask' || how === 'ios') && (
        <div className="install-offer">
          <p>
            <strong>{t('installOffer')}</strong> {t(how === 'ios' ? 'installIos' : 'installHelp')}
          </p>
          {how === 'ask' && (
            <button type="button" className="row-btn" onClick={() => { seeOffer(); void install(); }}>
              <Download /> {t('install')}
            </button>
          )}
          <button type="button" className="row-btn" onClick={seeOffer}>{t(how === 'ask' ? 'notNow' : 'ok')}</button>
        </div>
      )}
    </div>
  );
};

export default Finish;
