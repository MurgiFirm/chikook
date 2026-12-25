import React from 'react';
import { useT } from '../../i18n';
import { useTimerStore } from '../../store/timerStore';
import TimerRows from './TimerRows';

/** Timers at the bottom of the home and recipe pages. */
const TimerBar: React.FC = () => {
  const { t } = useT();
  const any = useTimerStore((s) => s.timers.length > 0);

  // Keeps a gap under the page as tall as the bar, so it never hides the end of it.
  const measure = React.useCallback((node: HTMLElement | null) => {
    if (!node) return;
    const root = document.documentElement.style;
    const observer = new ResizeObserver(() => root.setProperty('--timer-bar-height', `${node.offsetHeight}px`));
    observer.observe(node);
    return () => {
      observer.disconnect();
      root.removeProperty('--timer-bar-height');
    };
  }, []);

  return (
    <>
      <div className="timer-gap" aria-hidden="true" />
      <section ref={measure} className={any ? 'timer-bar' : undefined} aria-label={t('timers')}>
        <TimerRows />
      </section>
    </>
  );
};

export default TimerBar;
