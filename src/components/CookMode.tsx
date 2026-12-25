import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Check, ChevronLeft, ChevronRight, Pause, Play, Plus, RotateCcw, Timer as TimerIcon, Undo2 } from 'lucide-react';
import type { Recipe } from '../data/recipes';
import { useBarColor } from '../hooks/useBarColor';
import { useNow } from '../hooks/useNow';
import { useT } from '../i18n';
import { forgetStepAsked, goUp, openPanel, recipeUrl, stepAsked } from '../router';
import { startStepTimer, useCookingStore, useSteps, type CookingStep } from '../store/cookingStore';
import { useSettingsStore } from '../store/settingsStore';
import { secondsLeft, timerId, useTimerStore } from '../store/timerStore';
import { finishedAgo, timerWords } from '../timerWords';
import { undoable } from '../undo';
import Finish from './Finish';
import LangSwitch from './LangSwitch';
import StepClip from './StepClip';
import Strip from './Strip';
import TimerRows from './Timer/TimerRows';

/** The step's own timer, big enough to read from across the kitchen. */
const Clock: React.FC<{ recipe: Recipe; step: CookingStep; waiting: boolean }> = ({ recipe, step, waiting }) => {
  const words = useT();
  const { t, clock, heat } = words;
  const timer = useTimerStore((s) => s.timers.find((x) => x.id === timerId(recipe.id, step.id)));
  const { pause, resume, restart, addTime } = useTimerStore();
  const now = useNow(!!timer && timer.status !== 'paused');
  const heatWords = step.heat && <span>{heat(step.heat)}</span>;

  if (!timer) {
    return (
      <>
        {step.timerDuration && waiting && (
          <button type="button" className="cook-start" onClick={() => startStepTimer(recipe, step)}>
            <Play aria-hidden="true" /> {t('startTimer', { time: clock(step.timerDuration) })}
          </button>
        )}
        {heatWords && <p className="cook-sub">{heatWords}</p>}
      </>
    );
  }

  const ringing = timer.status === 'ringing';
  const paused = timer.status === 'paused';
  const { range } = timerWords(timer, words);
  const left = clock(secondsLeft(timer, now));
  return (
    <div className={ringing ? 'cook-clock ringing' : 'cook-clock'}>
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
      <div className="cook-sub">
        {!ringing && heatWords}
        {ringing ? null : paused ? (
          <button type="button" onClick={() => resume(timer.id)}><Play /> {t('resume')}</button>
        ) : (
          <button type="button" onClick={() => pause(timer.id)}><Pause /> {t('pause')}</button>
        )}
        <button type="button" onClick={() => addTime(timer.id, 120)}><Plus /> {t('plus2')}</button>
        <button type="button" className="icon-btn" onClick={() => (ringing ? restart(timer.id) : undoable('timerRestarted', () => restart(timer.id), timer))} aria-label={t('restart')}><RotateCcw /></button>
      </div>
    </div>
  );
};

/** One step filling the screen, in the colour of what the pot is doing. */
const CookMode: React.FC<{ recipe: Recipe; notice?: React.ReactNode }> = ({ recipe, notice }) => {
  const { t, pick } = useT();
  const steps = useSteps(recipe.id);
  const toggleStep = useCookingStore((s) => s.toggleStep);
  const showClips = useSettingsStore((s) => s.showClips);

  // Follows the first unticked step, unless another one is being looked at.
  const [pinned, setPinned] = useState<number | null>(stepAsked);
  useEffect(forgetStepAsked, []);
  const firstOpen = steps.findIndex((s) => !s.completed);
  const next = firstOpen < 0 ? steps.length : firstOpen;
  const index = pinned !== null && pinned < steps.length ? pinned : next;
  const step = steps.at(index);
  const looking = index === next ? null : index < next ? 'behind' : 'ahead';

  const counting = useTimerStore((s) => s.timers.find((x) => step && x.id === timerId(recipe.id, step.id) && x.status !== 'ringing'));
  const movedAt = useRef(0);
  // Which way the next step comes in from.
  const [way, setWay] = useState<'on' | 'back'>('on');

  const goTo = (i: number) => {
    setWay(i < index ? 'back' : 'on');
    setPinned(i === next ? null : i);
  };
  const exit = () => goUp(recipeUrl(recipe.id));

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

  const stage = step ? (step.stage ?? 'other') : 'finish';
  useBarColor('.cook', '--back', stage);
  const text = step ? pick(step.description, step.descriptionBn) : '';

  return (
    <main className={`cook ${stage} go-${way}`}>
      <span className="cook-pour" key={stage} aria-hidden="true" />
      <header className="cook-top">
        <button type="button" className="icon-btn" onClick={exit} aria-label={t('method')}>
          <ArrowLeft />
        </button>
        <h1>
          {step ? t('stepOf', { n: index + 1, total: steps.length }) : t('stepDone')}
          {step?.stage && ` · ${t(step.stage)}`}
        </h1>
        <button type="button" className="icon-btn" onClick={() => openPanel('timer')} aria-label={t('quickTimer')}>
          <TimerIcon />
        </button>
        <LangSwitch />
      </header>
      <div className="cook-strip">
        <Strip steps={steps} done={steps.filter((s) => s.completed).map((s) => s.id)} current={index} timer={counting} />
      </div>
      {notice}

      {step ? (
        <div className="cook-body">
          {showClips && recipe.video && step.clip && (
            <StepClip video={recipe.video} clip={step.clip} creditName={recipe.credit?.name} />
          )}
          <div className="cook-text" key={step.id}>
            {looking === 'ahead' && <p className="cook-note">{t('lookingAhead')}</p>}
            <p className={text.length > 85 ? 'cook-step long' : 'cook-step'}>{text}</p>
            <Clock recipe={recipe} step={step} waiting={!looking} />
            {step.doneWhen && (
              <p className="cook-when">
                {t('doneWhen')}: {pick(step.doneWhen, step.doneWhenBn)}
              </p>
            )}
            {looking === 'behind' && (
              <p className="cook-sub">
                <button type="button" onClick={() => { setPinned(null); toggleStep(recipe.id, step.id); }}>
                  <Undo2 /> {t('notDoneYet')}
                </button>
              </p>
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
            <button type="button" className="cook-next" onClick={forward}>
              {looking === 'ahead' ? (
                t('backToStep', { n: next + 1 })
              ) : looking === 'behind' ? (
                <>{t('next')} <ChevronRight /></>
              ) : (
                <><Check /> {t(index === steps.length - 1 ? 'finishStep' : 'doneNext')}</>
              )}
            </button>
          </nav>
        )}
      </div>
    </main>
  );
};

export default CookMode;
