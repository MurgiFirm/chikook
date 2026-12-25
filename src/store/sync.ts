import { useCookingStore } from './cookingStore';
import { syncRecipes, useRecipeStore } from './recipeStore';
import { useSettingsStore } from './settingsStore';
import { useTimerStore } from './timerStore';

const stores = [useCookingStore, useTimerStore, useSettingsStore];

/** Picks up what another open tab or the installed app saved, so neither overwrites the other. */
export function keepCopiesInStep() {
  const read = (key?: string | null) => {
    if (!key || key === useRecipeStore.persist.getOptions().name) syncRecipes();
    for (const { persist } of stores) {
      if (!key || persist.getOptions().name === key) void persist.rehydrate();
    }
  };
  // Fires only in the other copies, not in the one that saved.
  window.addEventListener('storage', (e) => read(e.key));
  // A sleeping page can miss those.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') read();
  });
}
