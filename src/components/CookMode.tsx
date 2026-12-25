import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, List, Play, Settings as SettingsIcon } from 'lucide-react';
import type { Recipe } from '../data/recipes';
import { forgetStepAsked, stepAsked } from '../router';
import { canTick, startStepTimer, useCookingStore, useSteps } from '../store/cookingStore';
import { useSettingsStore } from '../store/settingsStore';
import { timerId, useTimerStore } from '../store/timerStore';
import { formatClock } from '../utils/time';
import Finish from './Finish';
import StepClip from './StepClip';

interface CookModeProps {
  recipe: Recipe;
  onExit: () => void;
  onAllSteps: () => void;
  onSettings: () => void;
  notice?: React.ReactNode;
  quickTimer: React.ReactNode;
}

/** One step filling the screen, to be read from across the counter. */
const CookMode: React.FC<CookModeProps> = ({ recipe, onExit, onAllSteps, onSettings, notice, quickTimer }) => {
  const steps = useSteps(recipe.id);
  const toggleStep = useCookingStore((s) => s.toggleStep);
  const showClips = useSettingsStore((s) => s.showClips);
  const timers = useTimerStore((s) => s.timers);

  // Follows the first unticked step, unless Back has been used to look at an earlier one.
  const [pinned, setPinned] = useState<number | null>(stepAsked);
  useEffect(forgetStepAsked, []);
  const firstOpen = steps.findIndex((s) => !s.completed);
  const next = firstOpen < 0 ? steps.length : firstOpen;
  const index = pinned ?? next;
  const step = steps[index];
  const timer = step && timers.find((t) => t.id === timerId(recipe.id, step.id));

  const goTo = (i: number) => setPinned(i >= next ? null : i);

  const forward = () => {
    if (!step) return;
    if (!step.completed && canTick(steps, step.id)) {
      setPinned(null);
      toggleStep(recipe.id, step.id);
    } else {
      goTo(index + 1);
    }
  };

  return (
    <main className="cook-mode">
      <header className="cook-top">
        <button type="button" className="cook-icon-btn" onClick={onExit} aria-label="Back to recipes">
          <ArrowLeft />
        </button>
        <h1 className="cook-count" aria-label={step ? `Step ${index + 1} of ${steps.length}` : 'Done'}>
          {step ? `${index + 1} / ${steps.length}` : 'Done'}
        </h1>
        {quickTimer}
        <button type="button" className="timer-btn" onClick={onAllSteps}>
          <List /> All steps
        </button>
        <button type="button" className="cook-icon-btn" onClick={onSettings} aria-label="Settings">
          <SettingsIcon />
        </button>
      </header>
      <progress className="cook-progress" max={steps.length} value={next} aria-label="Steps done" />
      {notice}

      {!step ? (
        <div className="cook-body">
          <Finish recipe={recipe} onExit={onExit} />
        </div>
      ) : (
        <div className="cook-body">
          <div className="cook-text">
            <p className="cook-step">{step.description}</p>
            {step.descriptionBn && <p className="cook-step" lang="bn">{step.descriptionBn}</p>}
            {step.doneWhen && (
              <p className="cook-done-when"><strong>Done when:</strong> {step.doneWhen}</p>
            )}
            {step.heat && <p className="cook-heat">🔥 {step.heat} heat</p>}
            {step.timerDuration && !step.completed && !timer && canTick(steps, step.id) && (
              <button type="button" className="timer-btn solid cook-start" onClick={() => startStepTimer(recipe, step)}>
                <Play /> Start {formatClock(step.timerDuration)}
              </button>
            )}
            {index === 0 && !!recipe.ingredients?.length && !step.completed && (
              <button type="button" className="timer-btn cook-start" onClick={onAllSteps}>
                <List /> Check the ingredients
              </button>
            )}
          </div>
          {showClips && recipe.video && step.clip && (
            <StepClip
              key={step.id}
              video={recipe.video}
              clip={step.clip}
              creditName={recipe.credit?.name}
            />
          )}
        </div>
      )}

      {step && (
        <nav className="cook-nav" aria-label="Steps">
          <button type="button" className="timer-btn" onClick={() => goTo(index - 1)} disabled={index === 0}>
            <ArrowLeft /> Back
          </button>
          <button type="button" className="timer-btn solid cook-next" onClick={forward}>
            {step.completed ? (
              <>Next <ArrowRight /></>
            ) : (
              <><Check /> {index === steps.length - 1 ? 'Finish' : 'Done, next'}</>
            )}
          </button>
        </nav>
      )}
    </main>
  );
};

export default CookMode;
