import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { BUILTIN_RECIPES, OLD_CURRY_ID, villageChickenCurry } from '../data/recipes';
import type { Recipe } from '../data/recipes';
import { repairSaved, savedRecipes } from '../data/validateRecipe';
import { isObject, jsonStorage } from '../utils/storage';

const isBuiltin = (id: string) => BUILTIN_RECIPES.some((r) => r.id === id);

/** What the library shows: the app's recipes, then your own. */
const combine = (custom: Recipe[], hidden: string[]) => [
  ...BUILTIN_RECIPES.filter((b) => !hidden.includes(b.id)).map((b) => custom.find((c) => c.id === b.id) ?? b),
  ...custom.filter((c) => !isBuiltin(c.id)),
];

/** True while reading what another open copy of the app saved. */
let syncing = false;

interface Saved {
  /** Imported recipes. Only these are stored on the phone. */
  custom: Recipe[];
  /** Built-in recipes that were deleted and can be restored. */
  hidden: string[];
  activeRecipeId: string | null;
}

interface RecipeLibraryStore extends Saved {
  recipes: Recipe[];

  importRecipe: (recipe: Recipe) => void;
  deleteRecipe: (id: string) => void;
  restoreBuiltins: () => void;
  setActiveRecipe: (id: string) => void;
  clearActiveRecipe: () => void;
  getActiveRecipe: () => Recipe | null;
}

export const useRecipeStore = create<RecipeLibraryStore>()(
  persist(
    (set, get) => {
      const change = (custom: Recipe[], hidden: string[]) =>
        set({ custom, hidden, recipes: combine(custom, hidden) });

      return {
        custom: [],
        hidden: [],
        recipes: combine([], []),
        activeRecipeId: null,

        importRecipe: (recipe) => {
          const { custom, hidden } = get();
          const exists = custom.some((r) => r.id === recipe.id);
          change(
            exists ? custom.map((r) => (r.id === recipe.id ? recipe : r)) : [...custom, recipe],
            hidden.filter((id) => id !== recipe.id)
          );
        },

        deleteRecipe: (id) => {
          const { custom, hidden, activeRecipeId } = get();
          // Deleting your own version of a built-in recipe brings the built-in one back.
          const own = custom.some((r) => r.id === id);
          change(custom.filter((r) => r.id !== id), !own && isBuiltin(id) ? [...hidden, id] : hidden);
          if (activeRecipeId === id) set({ activeRecipeId: null });
        },

        restoreBuiltins: () => change(get().custom, []),

        setActiveRecipe: (id) => set({ activeRecipeId: id }),

        clearActiveRecipe: () => set({ activeRecipeId: null }),

        getActiveRecipe: () => {
          const { recipes, activeRecipeId } = get();
          return recipes.find((r) => r.id === activeRecipeId) ?? null;
        },
      };
    },
    {
      name: 'recipe-library',
      storage: jsonStorage(),
      version: 1,
      partialize: ({ custom, hidden, activeRecipeId }) => ({ custom, hidden, activeRecipeId }),
      // Older versions stored every recipe, the built-in one included.
      migrate: (saved) => {
        const old = saved as { recipes?: Recipe[]; activeRecipeId?: string | null };
        const recipes = savedRecipes(old.recipes);
        return {
          // Dropping the old curry is how people who saved it get the corrected one.
          custom: recipes.filter((r) => r.id !== OLD_CURRY_ID && !isBuiltin(r.id)).map(repairSaved),
          hidden: recipes.some((r) => r.id === OLD_CURRY_ID) ? [] : [OLD_CURRY_ID],
          activeRecipeId: old.activeRecipeId ?? null,
        } as Saved as RecipeLibraryStore;
      },
      merge: (saved, current) => {
        const old = isObject(saved) ? saved : {};
        const s: Saved = {
          custom: savedRecipes(old.custom),
          hidden: Array.isArray(old.hidden) ? old.hidden : [],
          // Each open copy of the app keeps its own open recipe.
          activeRecipeId: syncing
            ? current.activeRecipeId
            : typeof old.activeRecipeId === 'string' ? old.activeRecipeId : null,
        };
        // Someone who deleted the old curry doesn't get the new one pushed back.
        s.hidden = s.hidden.map((id) => (id === OLD_CURRY_ID ? villageChickenCurry.id : id));
        return { ...current, ...s, recipes: combine(s.custom, s.hidden) };
      },
    }
  )
);

/** Takes over another copy's recipes, but not which one it has open. */
export function syncRecipes() {
  syncing = true;
  void useRecipeStore.persist.rehydrate();
  syncing = false;
}
