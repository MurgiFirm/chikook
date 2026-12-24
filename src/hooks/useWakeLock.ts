import { useEffect, useState } from 'react';

/**
 * Keeps the screen on while `active`. Returns true if the phone won't allow it.
 */
export function useWakeLock(active: boolean) {
  const [refused, setRefused] = useState(false);

  useEffect(() => {
    if (!active) return;
    let lock: WakeLockSentinel | null = null;
    let asking = false;
    let stopped = false;

    const ask = async () => {
      if (stopped || asking || (lock && !lock.released) || document.visibilityState !== 'visible') return;
      asking = true;
      try {
        if (!('wakeLock' in navigator)) throw new Error('unsupported');
        lock = await navigator.wakeLock.request('screen');
        // The phone can take it back, e.g. when battery saver starts.
        lock.addEventListener('release', () => {
          if (!stopped && document.visibilityState === 'visible') setRefused(true);
        });
        if (stopped) void lock.release();
        else setRefused(false);
      } catch {
        if (!stopped) setRefused(true);
      }
      asking = false;
    };

    void ask();
    // The lock is dropped when you switch apps. Some phones also only allow it after a tap.
    document.addEventListener('visibilitychange', ask);
    document.addEventListener('click', ask);
    return () => {
      stopped = true;
      document.removeEventListener('visibilitychange', ask);
      document.removeEventListener('click', ask);
      void lock?.release();
      setRefused(false);
    };
  }, [active]);

  return refused;
}
