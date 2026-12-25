import React from 'react';
import { Languages, Plus, Settings, Timer } from 'lucide-react';
import { useT } from '../i18n';
import { openPanel } from '../router';
import { useSettingsStore } from '../store/settingsStore';

/** The home page's buttons, at the bottom where a thumb reaches them. */
const Dock: React.FC = () => {
  const { t, lang } = useT();
  const setLang = useSettingsStore((s) => s.setLang);
  const other = lang === 'en' ? 'bn' : 'en';
  return (
    <div className="dock" role="toolbar" aria-label={t('tools')}>
      <button type="button" onClick={() => openPanel('timer')}><Timer /> {t('timer')}</button>
      <button type="button" onClick={() => openPanel('import')}><Plus /> {t('addShort')}</button>
      <button type="button" onClick={() => setLang(other)} lang={other}><Languages /> {other === 'bn' ? 'বাংলা' : 'English'}</button>
      <button type="button" onClick={() => openPanel('settings')}><Settings /> {t('settings')}</button>
    </div>
  );
};

export default Dock;
