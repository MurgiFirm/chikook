import { useEffect, useRef } from 'react';
import { timerName, useTimerStore } from '../store/timerStore';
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
    return stopAlarm;
  }, [ringing]);

  // One notification for each timer that starts ringing, naming it.
  const ringingIds = useTimerStore((s) =>
    s.timers.filter((t) => t.status === 'ringing').map((t) => t.id).join('|')
  );
  const announced = useRef(new Set<string>());

  useEffect(() => {
    const ids = ringingIds ? ringingIds.split('|') : [];
    const fresh = ids.filter((id) => !announced.current.has(id));
    announced.current = new Set(ids);
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    for (const t of useTimerStore.getState().timers.filter((t) => fresh.includes(t.id))) {
      try {
        new Notification('⏰ Timer Done!', {
          body: timerName(t),
          tag: t.id,
          icon: `${import.meta.env.BASE_URL}icons/icon-192x192.png`,
        });
      } catch {
        // Android Chrome doesn't allow this constructor.
      }
    }
  }, [ringingIds]);
}
