import { cookUrl, navigate, parse, recipeUrl } from './router';
import { useCookingStore } from './store/cookingStore';
import { useRecipeStore } from './store/recipeStore';

/** The installed app opens on the recipe that was being cooked. In a browser the address decides. */
export function resumeCooking() {
  if (!matchMedia('(display-mode: standalone)').matches) return;
  if (parse(location.pathname, location.hash).page !== 'home') return;
  const recipe = useRecipeStore.getState().getActiveRecipe();
  if (!recipe) return;
  const done = useCookingStore.getState().progress[recipe.id] ?? [];
  if (recipe.steps.every((s) => done.includes(s.id))) return;
  // Both, so Back goes to the recipe and then home.
  navigate(recipeUrl(recipe.id));
  navigate(cookUrl(recipe.id));
}
