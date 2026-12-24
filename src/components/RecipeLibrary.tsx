import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, ChefHat, Play, BookOpen, RotateCcw } from 'lucide-react';
import { useRecipeStore } from '../store/recipeStore';
import { useCookingStore } from '../store/cookingStore';
import type { Recipe } from '../data/recipes';
import { formatDuration } from '../utils/duration';
import RecipeImport from './RecipeImport';

interface RecipeLibraryProps {
  onStartCooking: () => void;
}

const RecipeLibrary: React.FC<RecipeLibraryProps> = ({ onStartCooking }) => {
  const { recipes, hidden, restoreBuiltins, deleteRecipe, setActiveRecipe } = useRecipeStore();
  const { progress, resetRecipe } = useCookingStore();
  const [showImport, setShowImport] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [restartConfirm, setRestartConfirm] = useState<string | null>(null);

  const handleCook = (recipe: Recipe) => {
    setActiveRecipe(recipe.id);
    onStartCooking();
  };

  const handleStartOver = (id: string) => {
    if (restartConfirm === id) {
      resetRecipe(id);
      setRestartConfirm(null);
    } else {
      setRestartConfirm(id);
      setTimeout(() => setRestartConfirm((c) => (c === id ? null : c)), 3000);
    }
  };

  const handleDelete = (id: string) => {
    if (deleteConfirm === id) {
      resetRecipe(id);
      deleteRecipe(id);
      setDeleteConfirm(null);
    } else {
      setDeleteConfirm(id);
      // Auto-cancel confirm after 3s
      setTimeout(() => setDeleteConfirm((c) => (c === id ? null : c)), 3000);
    }
  };

  const totalSteps = (r: Recipe) => r.steps.length;
  const timerSteps = (r: Recipe) => r.steps.filter((s) => s.timerDuration && s.timerDuration > 0).length;
  const timedSeconds = (r: Recipe) => r.steps.reduce((a, s) => a + (s.timerDuration ?? 0), 0);

  return (
    <div className="recipe-library">
      {/* Header */}
      <div className="library-header">
        <div className="library-hero">
          <div className="library-hero-icon">
            <ChefHat size={36} />
          </div>
          <div>
            <h1 className="library-title">My Recipes</h1>
            <p className="library-subtitle">{recipes.length} recipe{recipes.length !== 1 ? 's' : ''} saved</p>
          </div>
        </div>
        <motion.button
          whileTap={{ scale: 0.92 }}
          className="library-import-btn"
          onClick={() => setShowImport(true)}
          aria-label="Import recipe"
        >
          <Plus size={20} />
          <span>Import Recipe</span>
        </motion.button>
      </div>

      {/* Recipe Grid */}
      <div className="recipe-grid">
        <AnimatePresence>
          {recipes.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="recipe-empty"
            >
              <BookOpen size={48} />
              <h3>No recipes yet</h3>
              <p>Import a recipe using JSON to get started.</p>
              <motion.button
                whileTap={{ scale: 0.92 }}
                className="library-import-btn"
                onClick={() => setShowImport(true)}
              >
                <Plus size={18} />
                <span>Import your first recipe</span>
              </motion.button>
            </motion.div>
          ) : (
            recipes.map((recipe, i) => {
              const ticked = progress[recipe.id] ?? [];
              const done = recipe.steps.filter((s) => ticked.includes(s.id)).length;
              const finished = done > 0 && done === recipe.steps.length;
              return (
              <motion.div
                key={recipe.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ delay: i * 0.06, type: 'spring', stiffness: 280, damping: 28 }}
                className="recipe-card"
              >
                <div className="recipe-card-top">
                  <div className="recipe-card-emoji">{recipe.emoji}</div>
                  <motion.button
                    whileTap={{ scale: 0.88 }}
                    className={`recipe-delete-btn${deleteConfirm === recipe.id ? ' confirm' : ''}`}
                    onClick={() => handleDelete(recipe.id)}
                    aria-label={deleteConfirm === recipe.id ? 'Confirm delete' : 'Delete recipe'}
                    title={deleteConfirm === recipe.id ? 'Tap again to confirm delete' : 'Delete recipe'}
                  >
                    <Trash2 size={16} />
                    {deleteConfirm === recipe.id && <span>Confirm?</span>}
                  </motion.button>
                </div>

                <div className="recipe-card-body">
                  <h2 className="recipe-card-name">{recipe.name}</h2>
                  <p className="recipe-card-desc">{recipe.description}</p>
                  {recipe.credit && <p className="recipe-card-credit">Recipe by {recipe.credit.name}</p>}
                </div>

                <div className="recipe-card-meta">
                  <span className="recipe-meta-pill">
                    <span className="meta-dot steps-dot" />
                    {totalSteps(recipe)} steps
                  </span>
                  {timerSteps(recipe) > 0 && (
                    <span className="recipe-meta-pill">
                      <span className="meta-dot timer-dot" />
                      {timerSteps(recipe)} timer{timerSteps(recipe) !== 1 ? 's' : ''}
                    </span>
                  )}
                  {timedSeconds(recipe) > 0 && (
                    <span className="recipe-meta-pill">
                      <span className="meta-dot time-dot" />
                      {formatDuration(timedSeconds(recipe))} timed
                    </span>
                  )}
                </div>

                {done > 0 && (
                  <div className="recipe-card-progress-wrap">
                    <div className="recipe-card-progress">
                      <div className="recipe-card-progress-fill" style={{ width: `${(done / recipe.steps.length) * 100}%` }} />
                    </div>
                    <span className="recipe-progress-label">{done} of {recipe.steps.length} steps</span>
                  </div>
                )}

                <div className="recipe-card-actions">
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    className="recipe-cook-btn"
                    onClick={() => {
                      if (finished) resetRecipe(recipe.id);
                      handleCook(recipe);
                    }}
                  >
                    <Play size={18} fill="currentColor" />
                    <span>{finished ? 'Cook Again' : done > 0 ? 'Resume' : 'Start Cooking'}</span>
                  </motion.button>
                  {done > 0 && !finished && (
                    <button type="button" className="timer-btn" onClick={() => handleStartOver(recipe.id)}>
                      <RotateCcw />
                      {restartConfirm === recipe.id ? 'Tap again' : 'Start over'}
                    </button>
                  )}
                </div>
              </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </div>

      {hidden.length > 0 && (
        <button type="button" className="timer-btn restore-btn" onClick={restoreBuiltins}>
          <RotateCcw /> Restore deleted recipe{hidden.length > 1 ? 's' : ''}
        </button>
      )}

      {/* Import Modal */}
      <AnimatePresence>
        {showImport && (
          <RecipeImport
            onClose={() => setShowImport(false)}
            onImported={(recipe) => {
              resetRecipe(recipe.id); // a re-imported recipe may have different steps
              handleCook(recipe);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default RecipeLibrary;
