import React, { useEffect, useRef } from 'react';
import { useCookingStore } from '../store/cookingStore';
import StepItem from './StepItem';
import { AnimatePresence } from 'framer-motion';

const StepList: React.FC = () => {
  const steps = useCookingStore((state) => state.steps);
  const list = useRef<HTMLDivElement>(null);
  const done = steps.filter((s) => s.completed).length;
  const first = useRef(true);

  // Bring the step being cooked into view, on opening and after each tick.
  useEffect(() => {
    const opening = first.current;
    first.current = false;
    if (opening && done === 0) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Wait for the cards to finish moving.
    const id = setTimeout(() => {
      const card = list.current?.querySelectorAll('.step-card')[done];
      card?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
    }, 350);
    return () => {
      clearTimeout(id);
      first.current = opening;
    };
  }, [done]);

  return (
    <div className="steps-container" ref={list}>
      <AnimatePresence>
        {steps.map((step, index) => (
          <StepItem key={step.id} step={step} index={index} />
        ))}
      </AnimatePresence>
    </div>
  );
};

export default StepList;
