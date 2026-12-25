import React from 'react';
import { Download } from 'lucide-react';
import { useT } from '../i18n';
import { useInstall } from '../install';

/** How to get the app on the home screen: a button where the browser allows it, or the steps. */
const InstallApp: React.FC = () => {
  const { t } = useT();
  const { how, install } = useInstall();
  if (how === 'installed') return <p>{t('installed')}</p>;
  return (
    <>
      <p>{t('installHelp')}</p>
      {how === 'ask' ? (
        <button type="button" className="btn small" onClick={install}>
          <Download /> {t('install')}
        </button>
      ) : (
        <p>{t(how === 'ios' ? 'installIos' : 'installOther')}</p>
      )}
    </>
  );
};

export default InstallApp;
