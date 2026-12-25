import React from 'react';
import { useSettingsStore } from '../store/settingsStore';

/** Swaps English and Bangla. */
const LangSwitch: React.FC = () => {
  const lang = useSettingsStore((s) => s.lang);
  const setLang = useSettingsStore((s) => s.setLang);
  return (
    <button
      type="button"
      className="lang-switch"
      aria-label={lang === 'en' ? 'EN, বাংলায় দেখুন' : 'বাং, show in English'}
      onClick={() => setLang(lang === 'en' ? 'bn' : 'en')}
    >
      <span className={lang === 'en' ? 'on' : undefined}>EN</span>
      <span className={lang === 'bn' ? 'on' : undefined} lang="bn">বাং</span>
    </button>
  );
};

export default LangSwitch;
