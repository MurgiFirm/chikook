import React from 'react';
import { useTimerNotification } from '../../hooks/useTimerNotification';
import { useSettingsStore } from '../../store/settingsStore';

/**
 * Shown with the first timer: what a web app can't promise, and a chance to
 * allow alerts at the moment they make sense.
 */
const TimerTip: React.FC = () => {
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
          <p><strong>Alarm sound is off.</strong></p>
          <button type="button" className="timer-btn" onClick={() => setAlarmSound(true)}>Turn on</button>
        </div>
      )}
      {!seen && (
        <div className="timer-tip">
          <p>
            <strong>Keep this screen open. A locked phone may not ring.</strong>
            {canAsk && ' Allow alerts to be told while you use other apps.'}
          </p>
          {canAsk && (
            <button
              type="button"
              className="timer-btn solid"
              onClick={() => {
                void requestPermission();
                dismiss();
              }}
            >
              Allow alerts
            </button>
          )}
          <button type="button" className="timer-btn" onClick={dismiss}>
            {canAsk ? 'Not now' : 'OK'}
          </button>
        </div>
      )}
    </>
  );
};

export default TimerTip;
