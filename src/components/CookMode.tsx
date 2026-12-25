import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, ChevronLeft, ChevronRight, Eye, Flame, Pause, Play, Plus, RotateCcw, Timer as TimerIcon, Undo2, X } from 'lucide-react';
import type { Recipe } from '../data/recipes';
import { useLeftOut } from '../hooks/useLeftOut';
import { useNow } from '../hooks/useNow';
import { useT } from '../i18n';
import { forgetStepAsked, goUp, openPanel, recipeUrl, stepAsked, useRoute } from '../router';
import { startStepTimer, useCookingStore, useSteps } from '../store/cookingStore';
import { useSettingsStore } from '../store/settingsStore';
import { secondsLeft, timerId, useTimerStore, type Timer } from '../store/timerStore';
import { finishedAgo, timerWords } from '../timerWords';
import { undoable } from '../undo';
import { amounts } from '../utils/amounts';
import { QuitPanel, StepsPanel } from './CookPanels';
import Finish from './Finish';
import Progress from './Progress';
import StepClip from './StepClip';
import TimerRows from './Timer/TimerRows';

/** The step's own timer, big enough to read from across the kitchen. */
const Clock: React.FC<{ timer: Timer }> = ({ timer }) => {
  const words = useT();
  const { t, clock } = words;
  const { pause, resume, restart, addTime } = useTimerStore();
  const now = useNow(timer.status !== 'paused');
  const ringing = timer.status === 'ringing';
  const paused = timer.status === 'paused';
  const { range } = timerWords(timer, words);
  const left = clock(secondsLeft(timer, now));
  return (
    <div className={`cook-clock ${timer.status}`}>
      {ringing ? (
        <>
          <p className="cook-time up">{t('timesUp')}</p>
          <p className="cook-ago">
            {finishedAgo(timer, now, words)}
            {range && ` · ${t('checkIt', { time: range })}`}
          </p>
        </>
      ) : (
        <p className={left.length > 5 ? 'cook-time long' : 'cook-time'} role="timer">
          {/* The last ten seconds beat. */}
          {!paused && secondsLeft(timer, now) <= 10 ? <span className="beat" key={left}>{left}</span> : left}
        </p>
      )}
      <div className="cook-buttons">
        {ringing ? null : paused ? (
          <button type="button" onClick={() => resume(timer.id)}><Play /> {t('resume')}</button>
        ) : (
          <button type="button" onClick={() => pause(timer.id)}><Pause /> {t('pause')}</button>
        )}
        <button type="button" onClick={() => addTime(timer.id, 120)}><Plus /> {t('plus2')}</button>
        <button type="button" onClick={() => (ringing ? restart(timer.id) : undoable('timerRestarted', () => restart(timer.id), timer))} aria-label={t('restart')}><RotateCcw /></button>
      </div>
    </div>
  );
};

/** A sideways swipe over the words turns to the next or the last step. The words follow the finger. */
function useSwipe(turn: (by: 1 | -1) => void) {
  const from = useRef<{ x: number; y: number } | null>(null);
  const moved = (e: React.TouchEvent) => {
    const { clientX, clientY } = e.changedTouches[0];
    const x = clientX - from.current!.x;
    return Math.abs(x) > Math.abs(clientY - from.current!.y) * 1.5 ? x : 0;
  };
  const pull = (e: React.TouchEvent, x: number) =>
    (e.currentTarget as HTMLElement).style.setProperty('--pull', `${x}px`);
  return {
    onTouchStart: (e: React.TouchEvent) => {
      const { clientX: x, clientY: y } = e.touches[0];
      // The edge of the screen belongs to the phone's own Back.
      from.current = e.touches.length === 1 && x > 24 && x < innerWidth - 24 ? { x, y } : null;
    },
    onTouchMove: (e: React.TouchEvent) => {
      if (from.current) pull(e, moved(e) * 0.4);
    },
    onTouchEnd: (e: React.TouchEvent) => {
      if (!from.current) return;
      const x = moved(e);
      from.current = null;
      pull(e, 0);
      if (Math.abs(x) > 56) turn(x < 0 ? 1 : -1);
    },
    onTouchCancel: (e: React.TouchEvent) => {
      from.current = null;
      pull(e, 0);
    },
  };
}

/** One step at a time: its part of the video, its words, its timer and one big button. */
const CookMode: React.FC<{ recipe: Recipe; notice?: React.ReactNode }> = ({ recipe, notice }) => {
  const { t, pick, clock, heat, digits, amount } = useT();
  const steps = useSteps(recipe.id);
  const { panel } = useRoute();
  const { toggleStep, startFrom } = useCookingStore();
  const showClips = useSettingsStore((s) => s.showClips);

  // Follows the first unticked step, unless another one is being looked at.
  const [pinned, setPinned] = useState<number | null>(stepAsked);
  useEffect(forgetStepAsked, []);
  const firstOpen = steps.findIndex((s) => !s.completed);
  const next = firstOpen < 0 ? steps.length : firstOpen;
  const index = pinned !== null && pinned < steps.length ? pinned : next;
  const step = steps.at(index);
  const looking = index === next ? null : index < next ? 'behind' : 'ahead';

  const timer = useTimerStore((s) => s.timers.find((x) => step && x.id === timerId(recipe.id, step.id)));
  const counting = timer?.status === 'ringing' ? undefined : timer;
  const movedAt = useRef(0);
  // Which way the next step comes in from.
  const [way, setWay] = useState<'on' | 'back'>('on');

  const goTo = (i: number) => {
    setWay(i < index ? 'back' : 'on');
    setPinned(i === next ? null : i);
  };
  // Nothing to lose yet: no need to ask.
  const started = useTimerStore((s) => s.timers.some((x) => x.recipeId === recipe.id)) || next > 0;
  const quit = () => (started ? openPanel('quit') : goUp(recipeUrl(recipe.id)));

  /** Counts the steps before this one as done, for someone who is already this far. */
  const startHere = () => {
    if (!step) return;
    const jump = () => startFrom(recipe.id, step.id);
    const { timers } = useTimerStore.getState();
    const lost = timers.find((x) => steps.slice(0, index).some((s) => x.id === timerId(recipe.id, s.id)));
    if (lost) undoable('timerStopped', jump, lost);
    else jump();
    setPinned(null);
  };

  const forward = () => {
    // The second half of a double tap would skip a step.
    if (!step || Date.now() - movedAt.current < 500) return;
    movedAt.current = Date.now();
    if (looking === 'ahead') goTo(next);
    else if (looking === 'behind') goTo(index + 1);
    else {
      setWay('on');
      setPinned(null);
      const tick = () => toggleStep(recipe.id, step.id);
      if (counting) undoable('timerStopped', tick, counting);
      else tick();
    }
  };

  // Swiping only looks around. It never ticks a step off.
  const swipe = useSwipe((by) => {
    const to = index + by;
    if (to >= 0 && to < steps.length) goTo(to);
  });

  const words = (s: { description: string; descriptionBn?: string }) => pick(s.description, s.descriptionBn);
  const { whole, names, items } = useLeftOut(recipe)(step ?? steps[0]);

  const fire = step?.heat && !whole && <p className="cook-fact"><Flame aria-hidden="true" /> {heat(step.heat)}</p>;

  return (
    <main className={`cook go-${way}`}>
      {step && showClips && recipe.video && step.clip && (
        <StepClip video={recipe.video} clip={step.clip} creditName={recipe.credit?.name} />
      )}
      {step && (
        <>
          <Progress total={steps.length} done={steps.map((s) => s.completed)} current={index} />
          <header className="cook-top">
            <h1>
              <button type="button" className="cook-pill" onClick={() => openPanel('steps')} aria-haspopup="dialog">
                <span className="sr-only">{t('stepOf', { n: index + 1, total: steps.length })}</span>
                <span aria-hidden="true">{digits(index + 1)}<small>/{digits(steps.length)}</small></span> <ChevronDown aria-hidden="true" />
              </button>
            </h1>
            <button type="button" className="icon-btn" onClick={() => openPanel('timer')} aria-label={t('quickTimer')}>
              <TimerIcon />
            </button>
            <button type="button" className="cook-pill" onClick={quit}>
              <X aria-hidden="true" /> {t('quit')}
            </button>
          </header>
        </>
      )}
      {notice}

      {step ? (
        <div className="cook-body" tabIndex={0} role="group" aria-label={t('stepOf', { n: index + 1, total: steps.length })} {...swipe}>
          <div className={timer ? 'cook-text timed' : 'cook-text'} key={step.id}>
            {looking === 'ahead' && <p className="cook-note">{t('lookingAhead')}</p>}
            {timer && <Clock timer={timer} />}
            {(names || whole) && <p className="cook-skip">{whole ? t('skipStep') : t('leaveOut', { names })}</p>}
            <p className={`cook-step ${whole ? 'skipped' : ''} ${words(step).length > 80 || items.length > 6 ? 'long' : ''}`}>
              {amounts(words(step)).map((p, i) => (p.amount ? <strong key={i}>{p.text}</strong> : p.text))}
            </p>
            {items.length > 0 && (
              <ul className="cook-add">
                {items.map((i) => (
                  <li key={i.name}>
                    {i.amount && <strong>{amount(i)}</strong>} {pick(i.name, i.nameBn)}
                  </li>
                ))}
              </ul>
            )}
            {!timer && step.timerDuration && !looking && (
              <div className="cook-buttons">
                <button type="button" className="cook-start" onClick={() => startStepTimer(recipe, step)}>
                  <Play aria-hidden="true" /> {t('startTimer', { time: clock(step.timerDuration) })}
                </button>
                {fire}
              </div>
            )}
            {(timer || !step.timerDuration || looking) && fire}
            {step.doneWhen && !whole && (
              <p className="cook-fact"><Eye aria-hidden="true" /> {t('doneWhen', { sign: pick(step.doneWhen, step.doneWhenBn) })}</p>
            )}
            {step.note && !whole && <p className="cook-small">{pick(step.note, step.noteBn)}</p>}
            {looking === 'ahead' && (
              <div className="cook-buttons">
                <button type="button" onClick={startHere}><Play /> {t('startHere')}</button>
              </div>
            )}
            {looking === 'behind' && (
              <div className="cook-buttons">
                <button type="button" onClick={() => { setPinned(null); toggleStep(recipe.id, step.id); }}>
                  <Undo2 /> {t('notDoneYet')}
                </button>
              </div>
            )}
          </div>
        </div>
      ) : (
        <Finish recipe={recipe} back={() => goTo(steps.length - 1)} />
      )}

      <div className="cook-foot">
        <TimerRows except={step && timerId(recipe.id, step.id)} />
        {step && (
          <nav className="cook-nav" aria-label={t('method')}>
            <button type="button" className="cook-back" onClick={() => goTo(index - 1)} disabled={index === 0} aria-label={t('back')}>
              <ChevronLeft />
            </button>
            <button type="button" className={looking ? 'cook-next looking' : 'cook-next'} onClick={forward}>
              {looking === 'ahead' ? (
                t('backToStep', { n: next + 1 })
              ) : looking === 'behind' ? (
                <>{t('next')} <ChevronRight /></>
              ) : (
                <><Check /> {t(index === steps.length - 1 ? 'finishStep' : whole ? 'skipNext' : 'doneNext')}</>
              )}
            </button>
          </nav>
        )}
      </div>
      {panel === 'steps' && <StepsPanel recipe={recipe} go={goTo} />}
      {panel === 'quit' && <QuitPanel recipe={recipe} next={next} />}
    </main>
  );
};

export default CookMode;
