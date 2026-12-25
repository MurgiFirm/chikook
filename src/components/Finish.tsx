import React from 'react';
import { ChevronLeft, Download } from 'lucide-react';
import type { Recipe } from '../data/recipes';
import { useT } from '../i18n';
import { useInstall } from '../install';
import { goHome, homeUrl } from '../router';
import { useSettingsStore } from '../store/settingsStore';
import Link from './Link';
import Picture from './Picture';

/** Shown once every step is ticked. */
const Finish: React.FC<{ recipe: Recipe; back: () => void }> = ({ recipe, back }) => {
  const { t, recipeName } = useT();
  const { how, install } = useInstall();
  const offered = useSettingsStore((s) => s.installOffered);
  const seeOffer = useSettingsStore((s) => s.seeInstallOffer);
  return (
    <div className="cook-body cook-finished">
      <div className="served">
        <Picture recipe={recipe} large />
        <svg className="steam" viewBox="0 0 120 80" aria-hidden="true">
          <path d="M30 76c-10-14 10-22 0-36s8-18 2-30" />
          <path d="M60 76c10-14-10-22 0-36s-8-18-2-30" />
          <path d="M90 76c-10-14 10-22 0-36s8-18 2-30" />
        </svg>
      </div>
      <div className="cook-text" role="status">
        <h1 className="cook-step">{t('ready', { name: recipeName(recipe) })}</h1>
        <p className="cook-when">{t('enjoy')}</p>
      </div>
      <div className="cook-nav">
        <button type="button" className="cook-back" onClick={back} aria-label={t('back')}>
          <ChevronLeft />
        </button>
        <Link href={homeUrl} go={goHome} className="cook-next">{t('home')}</Link>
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
