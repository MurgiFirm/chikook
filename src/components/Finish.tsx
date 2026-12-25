import React from 'react';
import { ChevronLeft, RotateCcw } from 'lucide-react';
import type { Recipe } from '../data/recipes';
import { useCookingStore } from '../store/cookingStore';

/** Shown once every step is ticked. */
const Finish: React.FC<{ recipe: Recipe; onExit: () => void }> = ({ recipe, onExit }) => {
  const resetRecipe = useCookingStore((s) => s.resetRecipe);
  return (
    <div className="finished" role="status">
      <p className="finish-emoji" aria-hidden="true">🎉</p>
      <p className="finish-title">Your {recipe.name} is ready!</p>
      <button type="button" className="timer-btn solid" onClick={onExit}>
        <ChevronLeft /> Back to recipes
      </button>
      <button type="button" className="timer-btn" onClick={() => resetRecipe(recipe.id)}>
        <RotateCcw /> Cook again
      </button>
    </div>
  );
};

export default Finish;
