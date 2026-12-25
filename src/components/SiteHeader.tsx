import React from 'react';
import { ArrowLeft, Settings, Timer } from 'lucide-react';
import { APP_NAME } from '../brand';
import { useT } from '../i18n';
import { goUp, homeUrl, openPanel } from '../router';
import LangSwitch from './LangSwitch';
import Link from './Link';

/** Top of the home and recipe pages. */
const SiteHeader: React.FC<{ back?: boolean }> = ({ back }) => {
  const { t } = useT();
  return (
    <header className="site-head">
      <Link href={homeUrl} className="brand" go={() => goUp(homeUrl)}>
        {back && <ArrowLeft aria-hidden="true" />}
        {back ? t('home') : APP_NAME}
      </Link>
      <button type="button" className="icon-btn" onClick={() => openPanel('timer')} aria-label={t('quickTimer')}>
        <Timer />
      </button>
      <button type="button" className="icon-btn" onClick={() => openPanel('settings')} aria-label={t('settings')}>
        <Settings />
      </button>
      <LangSwitch />
    </header>
  );
};

export default SiteHeader;
