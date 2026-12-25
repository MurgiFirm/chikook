import React from 'react';
import { Check } from 'lucide-react';
import type { Recipe, Stage } from '../data/recipes';
import { useT } from '../i18n';
import { useLeftOut } from '../hooks/useLeftOut';
import { cookUrl, navigate } from '../router';
import { useSteps } from '../store/cookingStore';
import Link from './Link';

/** Every step, under what the pot is doing. Tapping one opens it in cooking, or calls `go` when already there. */
const Method: React.FC<{ recipe: Recipe; go?: (index: number) => void }> = ({ recipe, go }) => {
  const { t, pick, digits, duration, heat } = useT();
  const steps = useSteps(recipe.id);
  const leftOut = useLeftOut(recipe);
  const next = steps.findIndex((s) => !s.completed);
  const parts: { name?: Stage; from: number; steps: typeof steps }[] = [];
  steps.forEach((s, i) => {
    const last = parts.at(-1);
    if (last && last.name === s.stage) last.steps.push(s);
    else parts.push({ name: s.stage, from: i, steps: [s] });
  });
  return (
    <div className="method">
      {parts.map((part) => (
        <section key={part.from}>
          {part.name && <h2>{t(part.name)}</h2>}
          <ol start={part.from + 1}>
            {part.steps.map((s, k) => {
              const i = part.from + k;
              const { whole, names } = leftOut(s);
              return (
                <li key={s.id}>
                  <Link
                    href={cookUrl(recipe.id)}
                    go={() => (go ? go(i) : navigate(cookUrl(recipe.id), { step: i }))}
                    className={s.completed ? 'done' : undefined}
                    aria-current={i === next && (go || next > 0) ? 'step' : undefined}
                  >
                    <span className="step-number">{s.completed ? <Check aria-label={t('stepDone')} /> : digits(i + 1)}</span>
                    <span className="step-text">
                      <span>{pick(s.description, s.descriptionBn)}</span>
                      {names && <strong className="step-skip">{whole ? t('skipStep') : t('leaveOut', { names })}</strong>}
                      {(s.timerDuration || s.heat) && (
                        <span className="step-more">
                          {[s.timerDuration && duration(s.timerDuration, s.timerMax), s.heat && heat(s.heat)]
                            .filter(Boolean)
                            .join(' · ')}
                        </span>
                      )}
                      {s.doneWhen && (
                        <span className="step-more">
                          {t('doneWhen')}: {pick(s.doneWhen, s.doneWhenBn)}
                        </span>
                      )}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ol>
        </section>
      ))}
    </div>
  );
};

export default Method;
