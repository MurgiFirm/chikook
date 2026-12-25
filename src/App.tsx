import { useEffect, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { Timer } from 'lucide-react';
import { APP_NAME } from './brand';
import CookMode from './components/CookMode';
import Home from './components/Home';
import OfflineIndicator from './components/OfflineIndicator';
import RecipeImport from './components/RecipeImport';
import RecipePage from './components/RecipePage';
import Settings from './components/Settings';
import QuickTimer from './components/Timer/QuickTimer';
import TimerBar from './components/Timer/TimerBar';
import { useTheme } from './hooks/useTheme';
import { useTimerAlerts } from './hooks/useTimerAlerts';
import { useWakeLock } from './hooks/useWakeLock';
import { useT } from './i18n';
import { closePanel, goUp, navigate, openPanel, recipeUrl, useRoute } from './router';
import { useCookingStore } from './store/cookingStore';
import { useRecipeStore } from './store/recipeStore';
import { useSettingsStore } from './store/settingsStore';
import { useTimerStore } from './store/timerStore';

function App() {
  const route = useRoute();
  const { t, lang, recipeName } = useT();
  const { theme, toggleTheme } = useTheme();
  const id = route.page === 'home' ? null : route.id;
  const recipe = useRecipeStore((s) => s.recipes.find((r) => r.id === id));
  const setActiveRecipe = useRecipeStore((s) => s.setActiveRecipe);
  const clearActiveRecipe = useRecipeStore((s) => s.clearActiveRecipe);
  const cooking = route.page === 'cook' && !!recipe;

  useTimerAlerts();

  // Keep the screen on while a recipe is being cooked or a timer is counting.
  const keepAwake = useSettingsStore((s) => s.keepAwake);
  const counting = useTimerStore((s) => s.timers.some((timer) => timer.status === 'running'));
  const awakeRefused = useWakeLock(keepAwake && (cooking || counting));
  const [hideAwakeNote, setHideAwakeNote] = useState(false);

  // Remembered so the installed app can open where you were cooking.
  useEffect(() => {
    if (cooking && id) setActiveRecipe(id);
    else clearActiveRecipe();
  }, [cooking, id, setActiveRecipe, clearActiveRecipe]);

  const title = recipe ? `${recipeName(recipe)} | ${APP_NAME}` : APP_NAME;
  useEffect(() => {
    document.title = title;
    document.documentElement.lang = lang;
  }, [title, lang]);

  return (
    <MotionConfig reducedMotion="user">
      <OfflineIndicator />

      {cooking ? (
        <CookMode
          key={recipe.id}
          recipe={recipe}
          onExit={() => goUp(recipeUrl(recipe.id))}
          onAllSteps={() => goUp(recipeUrl(recipe.id))}
          onSettings={() => openPanel('settings')}
          notice={
            awakeRefused &&
            !hideAwakeNote && (
              <div className="notice" role="status">
                <p>{t('screenMayLock')}</p>
                <button type="button" className="timer-btn" onClick={() => setHideAwakeNote(true)}>{t('ok')}</button>
              </div>
            )
          }
          quickTimer={
            <button type="button" className="cook-icon-btn" onClick={() => openPanel('timer')} aria-label={t('quickTimer')}>
              <Timer />
            </button>
          }
        />
      ) : route.page === 'home' ? (
        <Home />
      ) : (
        <RecipePage key={route.id} id={route.id} />
      )}

      <TimerBar />
      {route.panel === 'timer' && <QuickTimer onClose={closePanel} />}
      <AnimatePresence>
        {route.panel === 'import' && (
          <RecipeImport
            onClose={closePanel}
            onImported={(added) => {
              useCookingStore.getState().resetRecipe(added.id); // the new version may have different steps
              navigate(recipeUrl(added.id), { replace: true });
            }}
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {route.panel === 'settings' && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="settings-overlay"
              onClick={closePanel}
            />
            <motion.div
              className="settings-slide"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.3, ease: [0.2, 0, 0, 1] }}
            >
              <Settings isOpen onClose={closePanel} theme={theme} onToggleTheme={toggleTheme} />
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}

export default App;
