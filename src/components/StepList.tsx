import React, { useEffect, useRef } from 'react';
import { canTick, useSteps } from '../store/cookingStore';
import StepItem from './StepItem';
import RecipeInfo from './RecipeInfo';
import Finish from './Finish';
import { useRecipeStore } from '../store/recipeStore';
import { AnimatePresence } from 'framer-motion';

const StepList: React.FC<{ onExit: () => void }> = ({ onExit }) => {
  const steps = useSteps();
  const recipe = useRecipeStore((s) => s.recipes.find((r) => r.id === s.activeRecipeId));
  const list = useRef<HTMLDivElement>(null);
  const done = steps.filter((s) => s.completed).length;
  const current = steps.findIndex((s) => !s.completed);
  const first = useRef(true);

  // Bring the step being cooked into view, on opening and after each tick.
  useEffect(() => {
    const opening = first.current;
    first.current = false;
    if (opening && done === 0) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Wait for the cards to finish moving.
    const id = setTimeout(() => {
      const card =
        current < 0
          ? list.current?.querySelector('.finish')
          : list.current?.querySelectorAll('.step-card')[current];
      // From the top, so a clip isn't left under the timer bar.
      card?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    }, 350);
    return () => {
      clearTimeout(id);
      first.current = opening;
    };
  }, [done, current]);

  return (
    <div className="steps-container" ref={list}>
      {recipe && <RecipeInfo recipe={recipe} />}
      <AnimatePresence>
        {steps.map((step, index) => (
          <StepItem key={step.id} step={step} index={index} canComplete={canTick(steps, step.id)} current={index === current} />
        ))}
      </AnimatePresence>
      {recipe && done > 0 && current < 0 && <Finish recipe={recipe} onExit={onExit} />}
    </div>
  );
};

export default StepList;
