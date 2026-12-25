import type { Recipe, RecipeStep } from '../data/recipes';
import { useT } from '../i18n';
import { useCookingStore } from '../store/cookingStore';

/** What to add at a step, and in the bachelor version what its words mention but this cook leaves out. */
export function useLeftOut(recipe: Recipe) {
  const { pick } = useT();
  const on = useCookingStore((s) => s.bachelor.includes(recipe.id));
  return (step: RecipeStep) => ({
    whole: on && !!step.skippable,
    items: (step.add ?? []).filter((i) => !on || !i.optional),
    // A step with a list simply has a shorter list.
    names: (on && !step.add ? recipe.ingredients ?? [] : [])
      .filter((i) => i.skipAt?.includes(step.id))
      // Without the notes: "saffron", not "saffron (a pinch)".
      .map((i) => pick(i.name, i.nameBn).split(/[,(]/)[0].trim())
      .join(', '),
  });
}
