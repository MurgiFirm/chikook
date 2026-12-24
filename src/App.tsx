import { useEffect, useState } from 'react';
import { motion, AnimatePresence, MotionConfig } from 'framer-motion';
import { useRecipeStore } from './store/recipeStore';
import { useTimerAlerts } from './hooks/useTimerAlerts';
import { useTheme } from './hooks/useTheme';
import { useWakeLock } from './hooks/useWakeLock';
import { useSettingsStore } from './store/settingsStore';
import { useTimerStore } from './store/timerStore';
import ProgressBar from './components/ProgressBar';
import StepList from './components/StepList';
import CookMode from './components/CookMode';
import OfflineIndicator from './components/OfflineIndicator';
import Settings from './components/Settings';
import TimerBar from './components/Timer/TimerBar';
import QuickTimer from './components/Timer/QuickTimer';
import RecipeLibrary from './components/RecipeLibrary';
import { Settings as SettingsIcon, ArrowLeft, ChefHat, Timer } from 'lucide-react';
import './styles/main.scss';

type AppView = 'library' | 'cooking';

function App() {
  const [showSettings, setShowSettings] = useState(false);
  const [showQuickTimer, setShowQuickTimer] = useState(false);
  // Cooking starts one step at a time; the full list is a tap away.
  const [allSteps, setAllSteps] = useState(false);
  // Back into the recipe that was open last time.
  const [view, setView] = useState<AppView>(() =>
    useRecipeStore.getState().getActiveRecipe() ? 'cooking' : 'library'
  );

  const { activeRecipeId, getActiveRecipe, setActiveRecipe, clearActiveRecipe } = useRecipeStore();
  const { theme, toggleTheme } = useTheme();

  // Keep timers ticking
  useTimerAlerts();

  // Keep the screen on while a recipe is open or a timer is counting.
  const keepAwake = useSettingsStore((s) => s.keepAwake);
  const counting = useTimerStore((s) => s.timers.some((t) => t.status === 'running'));
  const awakeRefused = useWakeLock(keepAwake && (view === 'cooking' || counting));
  const [hideAwakeNote, setHideAwakeNote] = useState(false);

  // Give the cooking view its own history entry, so the phone's Back button returns to the list.
  useEffect(() => {
    if (view !== 'cooking' || !activeRecipeId) return;
    if (!history.state?.recipeId) history.pushState({ recipeId: activeRecipeId }, '');
    else history.replaceState({ recipeId: activeRecipeId }, '');
  }, [view, activeRecipeId]);

  useEffect(() => {
    const onPop = (e: PopStateEvent) => {
      const id: string | undefined = e.state?.recipeId;
      if (id) setActiveRecipe(id);
      else clearActiveRecipe();
      setView(id ? 'cooking' : 'library');
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [setActiveRecipe, clearActiveRecipe]);

  const handleStartCooking = () => {
    setAllSteps(false);
    setView('cooking');
  };

  // Progress is saved, so leaving needs no warning.
  const handleBackToLibrary = () => history.back();

  const activeRecipe = getActiveRecipe();

  const quickTimerButton = (
    <button type="button" className="cook-icon-btn" onClick={() => setShowQuickTimer(true)} aria-label="Quick timer">
      <Timer />
    </button>
  );

  const awakeNote = awakeRefused && !hideAwakeNote && (
    <div className="notice" role="status">
      <p>Your phone won't keep the screen on (battery saver?). It may lock while you cook.</p>
      <button type="button" className="timer-btn" onClick={() => setHideAwakeNote(true)}>OK</button>
    </div>
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="app-container">
        <OfflineIndicator />

        <AnimatePresence mode="wait">
          {view === 'library' ? (
            /* ── Recipe Library View ── */
            <motion.div
              key="library"
              initial={{ opacity: 0, x: -24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ type: 'tween', duration: 0.22, ease: [0.2, 0, 0, 1] }}
              className="view-wrapper"
            >
              <header className="app-header library-app-header">
                <div className="header-content">
                  <div className="logo-section">
                    <div className="logo-emoji">👨‍🍳</div>
                    <div className="logo-text">
                      <h1>ChefTimer</h1>
                      <p>Recipe Manager</p>
                    </div>
                  </div>
                  <div className="header-actions">
                    {quickTimerButton}
                    <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setShowSettings(true)}
                    className="settings-btn"
                    aria-label="Settings"
                  >
                    <SettingsIcon className="w-6 h-6" />
                    <span>Settings</span>
                  </motion.button>
                  </div>
                </div>
              </header>
              <main>
                <RecipeLibrary onStartCooking={handleStartCooking} />
              </main>
            </motion.div>
          ) : (
            /* ── Cooking View ── */
            <motion.div
              key="cooking"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 24 }}
              transition={{ type: 'tween', duration: 0.22, ease: [0.2, 0, 0, 1] }}
              className="view-wrapper"
            >
              {activeRecipe && !allSteps ? (
                <CookMode
                  recipe={activeRecipe}
                  onExit={handleBackToLibrary}
                  onAllSteps={() => setAllSteps(true)}
                  onSettings={() => setShowSettings(true)}
                  notice={awakeNote}
                  quickTimer={quickTimerButton}
                />
              ) : (
                <>
                  <header className="app-header">
                    <div className="header-content">
                      <div className="logo-section">
                        <div className="logo-emoji">{activeRecipe?.emoji ?? '🍗'}</div>
                        <div className="logo-text">
                          <h1>{activeRecipe?.name ?? 'Recipe'}</h1>
                          <p>{activeRecipe ? `${activeRecipe.steps.length} steps` : ''}</p>
                        </div>
                      </div>
                      <div className="header-actions">
                        {quickTimerButton}
                        <motion.button
                          whileTap={{ scale: 0.9 }}
                          onClick={handleBackToLibrary}
                          className="back-btn"
                          aria-label="Back to recipes"
                        >
                          <ArrowLeft size={18} />
                          <span>Recipes</span>
                        </motion.button>
                        <motion.button
                          whileTap={{ scale: 0.9 }}
                          onClick={() => setShowSettings(true)}
                          className="settings-btn"
                          aria-label="Settings"
                        >
                          <SettingsIcon className="w-6 h-6" />
                          <span>Settings</span>
                        </motion.button>
                      </div>
                    </div>
                    <ProgressBar />
                  </header>
                  <main>
                    {awakeNote}
                    <button type="button" className="timer-btn solid cook-enter" onClick={() => setAllSteps(false)}>
                      <ChefHat /> One step at a time
                    </button>
                    <StepList onExit={handleBackToLibrary} />
                  </main>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        <TimerBar />
        {showQuickTimer && <QuickTimer onClose={() => setShowQuickTimer(false)} />}

        {/* Settings Panel */}
        <AnimatePresence>
          {showSettings && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="settings-overlay"
                onClick={() => setShowSettings(false)}
              />
              <motion.div
                style={{ position: 'fixed', top: 0, right: 0, height: '100vh', width: '100%', maxWidth: 360, zIndex: 1001 }}
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ type: 'tween', duration: 0.3, ease: [0.2, 0, 0, 1] }}
              >
                <Settings
                  isOpen={showSettings}
                  onClose={() => setShowSettings(false)}
                  theme={theme}
                  onToggleTheme={toggleTheme}
                  onGoToLibrary={() => {
                    setShowSettings(false);
                    if (view === 'cooking') handleBackToLibrary();
                  }}
                />
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}

export default App;

