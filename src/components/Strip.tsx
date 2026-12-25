import React from 'react';
import type { RecipeStep, Stage } from '../data/recipes';
import { useT } from '../i18n';

const STAGES: (Stage | 'other')[] = ['fry', 'masala', 'simmer', 'finish', 'other'];

interface StripProps {
  steps: RecipeStep[];
  /** Steps already done are faded. */
  done?: number[];
  current?: number;
}

/** The shape of a dish: one block per step, in the colour of the pot, longer where it waits. */
const Strip: React.FC<StripProps> = ({ steps, done = [], current }) => (
  <span className="strip" aria-hidden="true">
    {steps.map((s, i) => (
      <i
        key={s.id}
        className={[s.stage ?? 'other', done.includes(s.id) && 'done', i === current && 'current'].filter(Boolean).join(' ')}
        style={{ flexGrow: (s.timerDuration ?? 0) / 60 }}
      />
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
