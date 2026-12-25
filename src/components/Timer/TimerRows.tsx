import React, { useState } from 'react';
import { AlarmClock, Check, ChevronDown, ChevronRight, Pause, Play, Plus, RotateCcw, Square } from 'lucide-react';
import { useNow } from '../../hooks/useNow';
import { useT } from '../../i18n';
import { cookUrl, navigate, useRoute } from '../../router';
import { canTick, useCookingStore, useSteps } from '../../store/cookingStore';
import { bySoonest, secondsLeft, useTimerStore, type Timer } from '../../store/timerStore';
import { finishedAgo, timerWords } from '../../timerWords';
import { undoable } from '../../undo';
import Link from '../Link';
import TimerTip from './TimerTip';

const Row: React.FC<{ timer: Timer; now: number }> = ({ timer, now }) => {
  const words = useT();
  const { t, clock } = words;
  const { pause, resume, restart, addTime, remove } = useTimerStore();
  const toggleStep = useCookingStore((s) => s.toggleStep);
  const steps = useSteps(timer.recipeId);
  const [open, setOpen] = useState(false);
  const { name, label, range } = timerWords(timer, words);
  const ringing = timer.status === 'ringing';

  // The way to a step from anywhere but its own cooking screen.
  const route = useRoute();
  const at = steps.findIndex((s) => s.id === timer.stepId);
  const elsewhere = at >= 0 && !(route.page === 'cook' && route.id === timer.recipeId);
  const url = cookUrl(timer.recipeId);
  const go = () => navigate(url, { step: at });

  const more = (
    <button type="button" className="row-btn" onClick={() => addTime(timer.id, 120)}>
      <Plus /> {t('plus2')}
    </button>
  );
  const stop = (
    <button type="button" className="row-btn" onClick={() => (ringing ? remove(timer.id) : undoable('timerStopped', () => remove(timer.id), timer))}>
      <Square /> {t('stop')}
    </button>
  );

  if (ringing) {
    const step = steps[at];
    const canDone = !!step && !step.completed && canTick(steps, timer.stepId);
    return (
      <li className="timer-row ringing">
        <p className="ring-title">
          <AlarmClock aria-hidden="true" /> {t('timesUp')}
        </p>
        {elsewhere ? (
          <Link href={url} go={go} className="ring-name">
            {name} <ChevronRight aria-hidden="true" />
          </Link>
        ) : (
          <p className="ring-name">{name}</p>
        )}
        <p>{finishedAgo(timer, now, words)}</p>
        {range && <p>{t('checkIt', { time: range })}</p>}
        <div className="row-btns">
          {canDone && (
            <button type="button" className="row-btn main" onClick={() => toggleStep(timer.recipeId, timer.stepId)}>
              <Check /> {t('done')}
            </button>
          )}
          {more}
          {stop}
        </div>
      </li>
    );
  }

  const paused = timer.status === 'paused';
  return (
    <li className="timer-row">
      <div className="row-line">
        <button type="button" className="row-what" aria-expanded={open} onClick={() => setOpen(!open)}>
          <ChevronDown aria-hidden="true" />
          <span>
            {name}
            {open && <small>{label}</small>}
          </span>
          <strong role="timer">{clock(secondsLeft(timer, now))}</strong>
        </button>
        <button
          type="button"
          className="icon-btn"
          aria-label={`${t(paused ? 'resume' : 'pause')}: ${name}`}
          onClick={() => (paused ? resume : pause)(timer.id)}
        >
          {paused ? <Play /> : <Pause />}
        </button>
      </div>
      {open && (
        <div className="row-btns">
          {more}
          <button type="button" className="row-btn" onClick={() => undoable('timerRestarted', () => restart(timer.id), timer)}>
            <RotateCcw /> {t('restart')}
          </button>
          {stop}
          {elsewhere && (
            <Link href={url} go={go} className="row-btn">
              {t('openStep')} <ChevronRight />
            </Link>
          )}
        </div>
      )}
    </li>
  );
};

/** Every timer as a row, ringing ones first. Cook mode leaves out the one it shows itself. */
const TimerRows: React.FC<{ except?: string; only?: 'ringing' }> = ({ except, only }) => {
  const words = useT();
  const all = useTimerStore((s) => s.timers);
  const timers = all.filter((timer) => timer.id !== except && (!only || timer.status === only));
  const now = useNow(timers.some((timer) => timer.status !== 'paused'));
  const ringing = all.filter((timer) => timer.status === 'ringing');

  return (
    <>
      {/* Present before anything rings, so screen readers notice the change. */}
      <p className="sr-only" role="alert">
        {ringing.map((timer) => `${words.t('timesUp')} ${timerWords(timer, words).name}. `).join('')}
      </p>
      {all.length > 0 && !only && <TimerTip />}
      {timers.length > 0 && (
        <ul className="timer-rows" aria-label={words.t('timers')}>
          {bySoonest(timers, now).map((timer) => (
            <Row key={timer.id} timer={timer} now={now} />
          ))}
        </ul>
      )}
    </>
  );
};

export default TimerRows;
