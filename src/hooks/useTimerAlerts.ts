import { useEffect } from 'react';
import { useTimerStore } from '../store/timerStore';
import { startAlarm, stopAlarm } from '../utils/alarm';

/** Run once in the app: finishes timers, and rings while any timer is ringing. */
export function useTimerAlerts() {
  const ringing = useTimerStore((s) => s.timers.some((t) => t.status === 'ringing'));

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
    if ('Notification' in window && Notification.permission === 'granted') {
      try {
        new Notification('⏰ Timer Done!', {
          body: 'Open the app to stop the alarm.',
          icon: `${import.meta.env.BASE_URL}icons/icon-192x192.png`,
        });
      } catch {
        // Android Chrome doesn't allow this constructor.
      }
    }
    return stopAlarm;
  }, [ringing]);
}
