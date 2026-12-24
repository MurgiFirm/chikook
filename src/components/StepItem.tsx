import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { gsap } from 'gsap';
import { startStepTimer, useCookingStore, type CookingStep } from '../store/cookingStore';
import { useRecipeStore } from '../store/recipeStore';
import { useSettingsStore } from '../store/settingsStore';
import StepClip from './StepClip';
import { reducedMotion } from '../utils/motion';
import { secondsLeft, timerId, useTimerStore } from '../store/timerStore';
import { formatClock } from '../utils/time';
import { formatRange } from '../utils/duration';
import { Check, Clock, Lock, Play } from 'lucide-react';
import { useNow } from '../hooks/useNow';

interface StepItemProps {
  step: CookingStep;
  index: number;
  canComplete: boolean;
  /** The step being cooked: the only one that shows its clip. */
  current: boolean;
}

const iconMap: Record<string, string> = {
  flame: '🔥', spice: '🧂', potato: '🥔', onion: '🧅',
  spices: '🌶️', ginger: '🫚', chicken: '🍗', 'spice-mix': '🌿',
  timer: '⏲️', 'pot-lid': '🍲', 'spice-powder': '✨', cook: '🔥',
  add: '➕', water: '💧', simmer: '♨️', finish: '✅',
};

const StepItem: React.FC<StepItemProps> = ({ step, index, canComplete, current }) => {
  const toggleStep = useCookingStore((s) => s.toggleStep);
  const recipe = useRecipeStore((s) => s.recipes.find((r) => r.id === s.activeRecipeId));
  const recipeId = recipe?.id;
  const showClips = useSettingsStore((s) => s.showClips);
  const timer = useTimerStore((s) => s.timers.find((t) => t.id === timerId(recipeId ?? '', step.id)));
  const cardRef = useRef<HTMLDivElement>(null);
  const now = useNow(timer?.status === 'running');
  const isLocked = !canComplete && !step.completed;

  // M3 entrance: slide up + fade
  useEffect(() => {
    if (cardRef.current && !reducedMotion()) {
      gsap.fromTo(
        cardRef.current,
        { y: 16, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.35, delay: index * 0.04, ease: 'power2.out', clearProps: 'transform,opacity' }
      );
    }
  }, [index]);

  const handleToggle = () => {
    if (recipeId && (canComplete || step.completed)) {
      toggleStep(recipeId, step.id);
      if (!step.completed && cardRef.current && !reducedMotion()) {
        gsap.to(cardRef.current, {
          scale: 1.03, duration: 0.15,
          yoyo: true, repeat: 1, ease: 'power2.inOut',
        });
      }
    }
  };

  const cardClass = [
    'step-card',
    step.completed ? 'completed' : '',
    isLocked ? 'locked' : '',
    timer ? 'active' : '',
  ].filter(Boolean).join(' ');

  const checkboxClass = [
    'step-checkbox',
    step.completed ? 'completed' : '',
    isLocked ? 'locked' : '',
  ].filter(Boolean).join(' ');

  return (
    <div ref={cardRef} className={cardClass}>
      {/* M3 Checkbox */}
      <motion.button
        whileTap={{ scale: isLocked ? 1 : 0.92 }}
        onClick={handleToggle}
        disabled={isLocked && !step.completed}
        className={checkboxClass}
        aria-label={step.completed ? 'Mark as incomplete' : isLocked ? 'Locked — complete previous step first' : 'Mark as complete'}
      >
        {step.completed ? (
          <motion.div
            initial={{ scale: 0, rotate: -90 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 18 }}
          >
            <Check strokeWidth={2.5} style={{ width: 20, height: 20 }} />
          </motion.div>
        ) : isLocked ? (
          <Lock style={{ width: 16, height: 16 }} />
        ) : null}
      </motion.button>

      {/* M3 Card Content */}
      <div className="step-content">
        <div className="step-header">
          {/* M3 Assist chip — step number */}
          <span className="step-badge">Step {step.id}</span>

          {/* Emoji Icon */}
          <span className="step-icon" role="img" aria-label={step.iconType}>
            {iconMap[step.iconType] ?? step.iconType ?? '👨‍🍳'}
          </span>

          {/* M3 Suggestion chip — timer duration (hidden when timer is actively displayed inline) */}
          {timer && (
            <div className={`timer-badge live${timer.status === 'ringing' ? ' ringing' : ''}`}>
              <Clock style={{ width: 14, height: 14 }} />
              <span>
                {timer.status === 'ringing' ? "Time's up" : formatClock(secondsLeft(timer, now))}
                {timer.status === 'paused' && ' paused'}
              </span>
            </div>
          )}
          {step.timerDuration && !step.completed && !timer && (
            <div className="timer-badge">
              <Clock style={{ width: 11, height: 11 }} />
              <span>{formatRange(step.timerDuration, step.timerMax)}</span>
            </div>
          )}
        </div>

        {/* Body Medium */}
        <p className={`step-description${step.completed ? ' completed' : ''}`}>
          {step.description}
        </p>

        {step.descriptionBn && <p className="step-description" lang="bn">{step.descriptionBn}</p>}
        {current && showClips && recipe?.video && step.clip && (
          <StepClip video={recipe.video} clip={step.clip} creditName={recipe.credit?.name} />
        )}
        {step.heat && <p className="step-extra"><strong>Heat:</strong> {step.heat}</p>}
        {step.doneWhen && <p className="step-extra"><strong>Done when:</strong> {step.doneWhen}</p>}

        {/* Lock hint */}
        <AnimatePresence>
          {isLocked && (
            <motion.div
              key="lock"
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              className="lock-message"
            >
              <Lock style={{ width: 11, height: 11 }} />
              <span>Complete previous step first</span>
            </motion.div>
          )}
        </AnimatePresence>

        {step.timerDuration && !step.completed && !timer && canComplete && (
          <button type="button" className="timer-btn solid timer-start" onClick={() => recipe && startStepTimer(recipe, step)}>
            <Play /> Start {formatClock(step.timerDuration)}
          </button>
        )}
      </div>
    </div>
  );
};

export default StepItem;