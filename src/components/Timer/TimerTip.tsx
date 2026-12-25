import React from 'react';
import { useTimerNotification } from '../../hooks/useTimerNotification';
import { useT } from '../../i18n';
import { useSettingsStore } from '../../store/settingsStore';

/**
 * Shown with the first timer: what a web app can't promise, and a chance to
 * allow alerts at the moment they make sense.
 */
const TimerTip: React.FC = () => {
  const { t } = useT();
  const seen = useSettingsStore((s) => s.timerTipSeen);
  const dismiss = useSettingsStore((s) => s.seeTimerTip);
  const alarmSound = useSettingsStore((s) => s.alarmSound);
  const setAlarmSound = useSettingsStore((s) => s.setAlarmSound);
  const { permission, requestPermission, isSupported } = useTimerNotification();
  const canAsk = isSupported && permission === 'default';

  return (
    <>
      {!alarmSound && (
        <div className="timer-tip">
          <p><strong>{t('alarmOff')}</strong></p>
          <button type="button" className="row-btn" onClick={() => setAlarmSound(true)}>{t('turnOn')}</button>
        </div>
      )}
      {!seen && (
        <div className="timer-tip">
          <p>
            <strong>{t('tipKeepOpen')}</strong>
            {canAsk && ` ${t('tipAllow')}`}
          </p>
          {canAsk && (
            <button
              type="button"
              className="row-btn main"
              onClick={() => {
                void requestPermission();
                dismiss();
              }}
            >
              {t('allowAlerts')}
            </button>
          )}
          <button type="button" className="row-btn" onClick={dismiss}>
            {t(canAsk ? 'notNow' : 'ok')}
          </button>
        </div>
      )}
    </>
  );
};

export default TimerTip;
