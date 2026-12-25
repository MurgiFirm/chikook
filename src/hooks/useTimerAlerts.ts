import { useEffect, useRef } from 'react';
import { translator } from '../i18n';
import { useSettingsStore } from '../store/settingsStore';
import { useTimerStore } from '../store/timerStore';
import { timerWords } from '../timerWords';
import { startAlarm, stopAlarm, unlockAudioOnFirstTap } from '../utils/alarm';
import { clearNotification, notify } from '../utils/notify';

/** Run once in the app: finishes timers, and rings while any timer is ringing. */
export function useTimerAlerts() {
  const ringing = useTimerStore((s) => s.timers.some((t) => t.status === 'ringing'));

  useEffect(() => unlockAudioOnFirstTap(), []);

  useEffect(() => {
    const tick = () => useTimerStore.getState().tick();
    tick();
    const id = setInterval(tick, 250);
    document.addEventListener('visibilitychange', tick);
    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', tick);
    };
  }, []);

  useEffect(() => {
    if (!ringing) return;
    startAlarm();
    return stopAlarm;
  }, [ringing]);

  // One phone alert for each timer that starts ringing, taken away once it is answered.
  const ringingIds = useTimerStore((s) =>
    s.timers.filter((t) => t.status === 'ringing').map((t) => t.id).join('|')
  );
  const announced = useRef(new Set<string>());

  useEffect(() => {
    const ids = new Set(ringingIds ? ringingIds.split('|') : []);
    const before = announced.current;
    announced.current = ids;
    const words = translator(useSettingsStore.getState().lang);
    for (const timer of useTimerStore.getState().timers) {
      if (ids.has(timer.id) && !before.has(timer.id)) {
        void notify(words.t('timesUp'), {
          body: timerWords(timer, words).name,
          tag: timer.id,
          icon: `${import.meta.env.BASE_URL}icons/icon-192x192.png`,
        });
      }
    }
    for (const id of before) if (!ids.has(id)) void clearNotification(id);
  }, [ringingIds]);
}
