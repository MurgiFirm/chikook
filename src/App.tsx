import { useEffect, useState } from 'react';
import { APP_NAME } from './brand';
import CookMode from './components/CookMode';
import Home from './components/Home';
import OfflineIndicator from './components/OfflineIndicator';
import RecipeImport from './components/RecipeImport';
import RecipePage from './components/RecipePage';
import Settings from './components/Settings';
import QuickTimer from './components/Timer/QuickTimer';
import TimerBar from './components/Timer/TimerBar';
import UndoSnack from './components/UndoSnack';
import { useBarColor } from './hooks/useBarColor';
import { useTheme } from './hooks/useTheme';
import { useTimerAlerts } from './hooks/useTimerAlerts';
import { useWakeLock } from './hooks/useWakeLock';
import { useT } from './i18n';
import { useRoute } from './router';
import { useRecipeStore } from './store/recipeStore';
import { useSettingsStore } from './store/settingsStore';
import { useTimerStore } from './store/timerStore';

function App() {
  const route = useRoute();
  const { t, lang, recipeName } = useT();
  const { theme, setTheme } = useTheme();
  const id = route.page === 'home' ? null : route.id;
  const recipe = useRecipeStore((s) => s.recipes.find((r) => r.id === id));
  const setActiveRecipe = useRecipeStore((s) => s.setActiveRecipe);
  const clearActiveRecipe = useRecipeStore((s) => s.clearActiveRecipe);
  const cooking = route.page === 'cook' && !!recipe;

  useTimerAlerts();
  useBarColor(cooking ? '.cook' : 'html', cooking ? '--back' : '--paper', theme);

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
    <>
      <OfflineIndicator />
      <UndoSnack />

      {cooking ? (
        <CookMode
          key={recipe.id}
          recipe={recipe}
          notice={
            awakeRefused &&
            matchMedia('(pointer: coarse)').matches && // a computer locking is no surprise
            !hideAwakeNote && (
              <div className="notice" role="status">
                <p>{t('screenMayLock')}</p>
                <button type="button" className="row-btn" onClick={() => setHideAwakeNote(true)}>{t('ok')}</button>
              </div>
            )
          }
        />
      ) : route.page === 'home' ? (
        <Home />
      ) : (
        <RecipePage key={route.id} id={route.id} />
      )}

      {!cooking && <TimerBar />}
      {route.panel === 'timer' && <QuickTimer />}
      {route.panel === 'import' && <RecipeImport />}
      {route.panel === 'settings' && <Settings theme={theme} setTheme={setTheme} />}
    </>
  );
}

export default App;
