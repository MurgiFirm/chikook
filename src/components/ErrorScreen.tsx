import React from 'react';
import { translator } from '../i18n';
import { useSettingsStore } from '../store/settingsStore';

/** Shown instead of a blank page if the app breaks. */
class ErrorScreen extends React.Component<{ children: React.ReactNode }, { broken: boolean }> {
  state = { broken: false };

  static getDerivedStateFromError() {
    return { broken: true };
  }

  render() {
    if (!this.state.broken) return this.props.children;
    const { t } = translator(useSettingsStore.getState().lang);
    return (
      <main className="error-screen">
        <h1>{t('broken')}</h1>
        <p>{t('brokenHelp')}</p>
        <button type="button" className="btn main" onClick={() => location.reload()}>
          {t('reload')}
        </button>
      </main>
    );
  }
}

export default ErrorScreen;
