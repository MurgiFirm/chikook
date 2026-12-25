import React from 'react';
import type { RecipeStep, Stage } from '../data/recipes';
import { useNow } from '../hooks/useNow';
import { useT } from '../i18n';
import { secondsLeft, type Timer } from '../store/timerStore';

const STAGES: (Stage | 'other')[] = ['prepare', 'fry', 'masala', 'simmer', 'finish', 'other'];

interface StripProps {
  steps: RecipeStep[];
  /** Steps already done are faded. */
  done?: number[];
  current?: number;
  /** Counting on the current step: its block fills up. */
  timer?: Timer;
}

const Fill: React.FC<{ timer: Timer }> = ({ timer }) => {
  const left = secondsLeft(timer, useNow(timer.status === 'running'));
  return <b style={{ transform: `scaleX(${1 - left / Math.max(timer.duration, left)})` }} />;
};

/** The shape of a dish: one block per step, in the colour of the pot, longer where it waits. */
const Strip: React.FC<StripProps> = ({ steps, done = [], current, timer }) => (
  <span className={current === steps.length ? 'strip whole' : 'strip'} aria-hidden="true">
    {steps.map((s, i) => (
      <i
        key={s.id}
        className={[s.stage ?? 'other', done.includes(s.id) && 'done', i === current && 'current', i === current && timer && 'filling'].filter(Boolean).join(' ')}
        style={{ flexGrow: (s.timerDuration ?? 0) / 60, animationDelay: current === steps.length ? `${i * 35}ms` : undefined }}
      >
        {i === current && timer && <Fill timer={timer} />}
      </i>
    ))}
  </span>
);

/** What the colours mean, for the stages this dish has. */
export const StripKey: React.FC<{ steps: RecipeStep[] }> = ({ steps }) => {
  const { t } = useT();
  const used = STAGES.filter((stage) => steps.some((s) => (s.stage ?? 'other') === stage));
  return (
    <ul className="strip-key" aria-label={t('shape')}>
      {used.map((stage) => (
        <li key={stage}>
          <i className={stage} aria-hidden="true" /> {t(stage)}
        </li>
      ))}
    </ul>
  );
};

export default Strip;
