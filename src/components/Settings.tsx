import React from 'react';
import { Bell, RotateCcw } from 'lucide-react';
import { APP_NAME } from '../brand';
import { useConfirmTap } from '../hooks/useConfirmTap';
import type { Theme } from '../hooks/useTheme';
import { useTimerNotification } from '../hooks/useTimerNotification';
import { useT } from '../i18n';
import type { Key } from '../i18n/strings';
import { useCookingStore } from '../store/cookingStore';
import { useSettingsStore } from '../store/settingsStore';
import InstallApp from './InstallApp';
import Sheet from './Sheet';

const Choice = <T extends string>(props: {
  title: string;
  value: T;
  options: [T, string, string?][];
  onChange: (value: T) => void;
}) => (
  <fieldset className="choice">
    <legend>{props.title}</legend>
    {props.options.map(([value, label, lang]) => (
      <label key={value} lang={lang}>
        <input
          type="radio"
          name={props.title}
          checked={props.value === value}
          onChange={() => props.onChange(value)}
        />
        {label}
      </label>
    ))}
  </fieldset>
);

const Switch: React.FC<{ name: Key; help: Key; on: boolean; set: (on: boolean) => void }> = ({ name, help, on, set }) => {
  const { t } = useT();
  return (
    <label className="switch">
      <span>
        <strong>{t(name)}</strong>
        <small id={`${name}-help`}>{t(help)}</small>
      </span>
      <input
        type="checkbox"
        role="switch"
        aria-label={t(name)}
        aria-describedby={`${name}-help`}
        checked={on}
        onChange={() => set(!on)}
      />
    </label>
  );
};

const Settings: React.FC<{ theme: Theme; setTheme: (theme: Theme) => void }> = ({ theme, setTheme }) => {
  const { t } = useT();
  const s = useSettingsStore();
  const resetAll = useCookingStore((state) => state.resetAll);
  const { permission, requestPermission, isSupported } = useTimerNotification();
  const [sure, clear] = useConfirmTap(resetAll);

  return (
    <Sheet title={t('settings')}>
      <Choice
        title={t('language')}
        value={s.lang}
        options={[['en', 'English', 'en'], ['bn', 'বাংলা', 'bn']]}
        onChange={s.setLang}
      />
      <Choice
        title={t('appearance')}
        value={theme}
        options={[['light', t('light')], ['dark', t('dark')]]}
        onChange={setTheme}
      />

      <section>
        <h3>{t('whileCooking')}</h3>
        <Switch name="alarmSound" help="alarmSoundHelp" on={s.alarmSound} set={s.setAlarmSound} />
        <Switch name="tapSounds" help="tapSoundsHelp" on={s.tapSound} set={s.setTapSound} />
        <Switch name="stepVideos" help="stepVideosHelp" on={s.showClips} set={s.setShowClips} />
        <Switch name="keepAwake" help="keepAwakeHelp" on={s.keepAwake} set={s.setKeepAwake} />
      </section>

      {isSupported && (
        <section>
          <h3>{t('alerts')}</h3>
          <p>{t(permission === 'granted' ? 'alertsOn' : permission === 'denied' ? 'alertsBlocked' : 'alertsAsk')}</p>
          {permission === 'default' && (
            <button type="button" className="btn small" onClick={requestPermission}>
              <Bell /> {t('allowAlerts')}
            </button>
          )}
        </section>
      )}

      <section>
        <h3>{t('install')}</h3>
        <InstallApp />
      </section>

      <section>
        <h3>{t('clearProgress')}</h3>
        <p>{t('clearProgressHelp')}</p>
        <button type="button" className="btn small" onClick={clear}>
          <RotateCcw /> {t(sure ? 'tapAgain' : 'clearProgress')}
        </button>
      </section>
      <p className="app-name">{APP_NAME}</p>
    </Sheet>
  );
};

export default Settings;
