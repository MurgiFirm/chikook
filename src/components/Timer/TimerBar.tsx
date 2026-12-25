import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { AlarmClock, Check, Pause, Play, Plus, RotateCcw, Square } from 'lucide-react';
import { useNow } from '../../hooks/useNow';
import { canTick, useCookingStore, useSteps } from '../../store/cookingStore';
import { bySoonest, finishedAgo, secondsLeft, timerName, useTimerStore, type Timer } from '../../store/timerStore';
import { formatClock } from '../../utils/time';
import { formatRange } from '../../utils/duration';
import TimerTip from './TimerTip';

const TimerRow: React.FC<{ timer: Timer; now: number }> = ({ timer, now }) => {
  const { pause, resume, restart, addTime, remove } = useTimerStore();
  const toggleStep = useCookingStore((s) => s.toggleStep);
  const steps = useSteps(timer.recipeId);

  const what = (
    <p className="timer-what">
      <strong>{timerName(timer)}</strong>
      <span>{timer.label}</span>
    </p>
  );

  if (timer.status === 'ringing') {
    const step = steps.find((s) => s.id === timer.stepId);
    const ago = finishedAgo(timer, now);
    const canDone = !!step && !step.completed && canTick(steps, timer.stepId);

    return (
      <li className="timer-row ringing">
        <div className="timer-alarm-title">
          <motion.span
            className="timer-alarm-icon"
            animate={{ rotate: [-14, 14, -10, 10, -6, 6, 0] }}
            transition={{ duration: 0.6, repeat: Infinity, repeatDelay: 1.2 }}
          >
            <AlarmClock />
          </motion.span>
          Time's up!
        </div>
        {what}
        {ago && <p className="timer-ago">{ago}</p>}
        {step?.timerMax && step.timerDuration && (
          <p>Check it. This step takes {formatRange(step.timerDuration, step.timerMax)}.</p>
        )}
        <div className="timer-actions">
          {canDone && (
            <button type="button" className="timer-btn solid" onClick={() => toggleStep(timer.recipeId, timer.stepId)}>
              <Check /> Done
            </button>
          )}
          <button type="button" className="timer-btn" onClick={() => addTime(timer.id, 120)}>
            <Plus /> 2 min
          </button>
          <button type="button" className="timer-btn" onClick={() => remove(timer.id)}>
            <Square /> Stop
          </button>
        </div>
      </li>
    );
  }

  const paused = timer.status === 'paused';
  return (
    <li className={`timer-row${paused ? ' paused' : ''}`}>
      <div className="timer-summary">
        <div className="timer-time">
          <span className="timer-value" role="timer">{formatClock(secondsLeft(timer, now))}</span>
          {paused && <span className="timer-state">Paused</span>}
        </div>
        {what}
      </div>
      <div className="timer-actions compact">
        {paused ? (
          <button type="button" className="timer-btn solid" onClick={() => resume(timer.id)}>
            <Play /> Resume
          </button>
        ) : (
          <button type="button" className="timer-btn" onClick={() => pause(timer.id)}>
            <Pause /> Pause
          </button>
        )}
        <button type="button" className="timer-btn" onClick={() => restart(timer.id)}>
          <RotateCcw /> Restart
        </button>
        <button type="button" className="timer-btn" onClick={() => addTime(timer.id, 120)}>
          <Plus /> 2 min
        </button>
        <button type="button" className="timer-btn" onClick={() => remove(timer.id)}>
          <Square /> Stop
        </button>
      </div>
    </li>
  );
};

/** Every timer, fixed to the bottom of every screen. */
const TimerBar: React.FC = () => {
  const timers = useTimerStore((s) => s.timers);
  const now = useNow(timers.some((t) => t.status !== 'paused'));
  const [height, setHeight] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);

  // Keeps a gap under the page as tall as the bar, so it never hides the last step.
  const measure = React.useCallback((node: HTMLElement | null) => {
    if (!node) return;
    // Cook mode sizes itself to the space left above the bar.
    const root = document.documentElement.style;
    const observer = new ResizeObserver(() => {
      setHeight(node.offsetHeight);
      root.setProperty('--timer-bar-height', `${node.offsetHeight}px`);
    });
    observer.observe(node);
    return () => {
      observer.disconnect();
      setHeight(0);
      root.removeProperty('--timer-bar-height');
    };
  }, []);

  // Read out by screen readers; present before anything rings so the change is noticed.
  const alert = (
    <p className="sr-only" role="alert">
      {timers.filter((t) => t.status === 'ringing').map((t) => `Time's up: ${timerName(t)}. `).join('')}
    </p>
  );

  if (timers.length === 0) return alert;
  const sorted = bySoonest(timers, now);
  const ringing = sorted.filter((t) => t.status === 'ringing');
  const counting = sorted.filter((t) => t.status !== 'ringing');
  // One counting timer gets the big controls; the rest are chips to switch to.
  const shown = counting.find((t) => t.id === picked) ?? (ringing.length ? undefined : counting[0]);
  const chips = ringing.length ? counting : counting.length > 1 ? counting : [];

  return (
    <>
      {alert}
      <div style={{ height }} aria-hidden="true" />
      <section ref={measure} className={`timer-bar${ringing.length ? ' ringing' : ''}`} aria-label="Timers">
        <TimerTip />
        {chips.length > 0 && (
          <div className="timer-chips" role="group" aria-label="Other timers">
            {chips.map((t) => (
              <button
                key={t.id}
                type="button"
                className="timer-chip"
                aria-pressed={t.id === shown?.id}
                onClick={() => setPicked(t.id)}
              >
                <strong>{formatClock(secondsLeft(t, now))}</strong>
                {/* Step first: a long dish name gets cut off, the number must not. */}
                <span>{t.recipeId === 'quick' ? t.dish : `Step ${t.stepId} · ${t.dish}`}</span>
              </button>
            ))}
          </div>
        )}
        <ul className={ringing.length > 1 ? 'several' : undefined}>
          {ringing.map((t) => (
            <TimerRow key={t.id} timer={t} now={now} />
          ))}
          {shown && <TimerRow key={shown.id} timer={shown} now={now} />}
        </ul>
      </section>
    </>
  );
};

export default TimerBar;
