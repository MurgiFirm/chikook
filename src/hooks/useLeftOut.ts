import type { Recipe, RecipeStep } from '../data/recipes';
import { useT } from '../i18n';
import { useCookingStore } from '../store/cookingStore';

/** In the bachelor version: what a step's words mention but this cook leaves out. Empty otherwise. */
export function useLeftOut(recipe: Recipe) {
  const { pick } = useT();
  const on = useCookingStore((s) => s.bachelor.includes(recipe.id));
  return (step: RecipeStep) => ({
    whole: on && !!step.skippable,
    names: (on ? recipe.ingredients ?? [] : [])
      .filter((i) => i.skipAt?.includes(step.id))
      // Without the notes: "saffron", not "saffron (a pinch)".
      .map((i) => pick(i.name, i.nameBn).split(/[,(]/)[0].trim())
      .join(', '),
  });
}
