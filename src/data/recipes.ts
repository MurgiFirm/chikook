// ─────────────────────────────────────────────────────────────
//  Recipe data types
//  Everything optional stays empty when the source doesn't say.
// ─────────────────────────────────────────────────────────────

export interface RecipeStep {
  id: number;
  description: string;
  emoji: string;
  timerDuration?: number; // seconds; omit if no timer
  timerMax?: number;      // top of a range such as 12-15 minutes, in seconds
  heat?: string;          // e.g. "medium-low"
  doneWhen?: string;      // what to look for
  descriptionBn?: string;
  clip?: { start: number; end: number }; // seconds into the recipe's video
}

export interface Ingredient {
  name: string;
  amount?: string;
  nameBn?: string;
}

export type VideoShape = 'vertical' | 'square' | 'wide';

export interface Recipe {
  id: string;          // unique string, e.g. "chicken-curry-001"
  name: string;        // display name
  emoji: string;       // single emoji representing the dish
  description: string; // short description shown on the recipe card
  steps: RecipeStep[];
  nameBn?: string;
  servings?: string;
  prepTime?: string;
  soakTime?: string;
  ingredients?: Ingredient[];
  credit?: { name: string; links: { label: string; url: string }[] };
  video?: { youtubeId: string; shape: VideoShape };
}

// ─────────────────────────────────────────────────────────────
//  Built-in: Chicken Curry (converted from original cookingSteps)
// ─────────────────────────────────────────────────────────────

export const chickenCurryRecipe: Recipe = {
  id: "chicken-curry-builtin",
  name: "Chicken Curry",
  emoji: "🍗",
  description: "A rich and aromatic chicken curry with whole spices, ginger, and fried potatoes.",
  steps: [
    { id: 1,  emoji: "🔥", description: "Heat 4 tbsp cooking oil." },
    { id: 2,  emoji: "🧂", description: "Add 1/4 tsp salt and 1/4 tsp turmeric to the oil." },
    { id: 3,  emoji: "🥔", description: "Fry 2 medium potatoes (cut into chunks), then remove and set aside." },
    { id: 4,  emoji: "🧅", description: "Add 2 medium thinly sliced onions to the oil." },
    { id: 5,  emoji: "🌿", description: "Add 1/2 tsp salt, 7 cardamoms, 2 small cinnamon sticks, 8 cloves, 3 bay leaves, and 8-10 peppercorns. Fry until brown." },
    { id: 6,  emoji: "🫚", description: "Add 1 tbsp ginger paste." },
    { id: 7,  emoji: "🍗", description: "Add 1 kg chicken." },
    { id: 8,  emoji: "🌶️", description: "Add 3/4 tsp turmeric, 1/2 tsp red chili powder, 1 tsp Kashmiri red chili, and 1 tsp salt (to taste)." },
    { id: 9,  emoji: "⏱️", description: "Sauté for 5 minutes on medium heat.", timerDuration: 300 },
    { id: 10, emoji: "🫕", description: "Cover and cook for 5 minutes on low heat.", timerDuration: 300 },
    { id: 11, emoji: "🌿", description: "Uncover and add 1½ tsp coriander powder, 1 tsp cumin powder, and 1/2 tsp garam masala." },
    { id: 12, emoji: "🔥", description: "Cover and cook for 10 minutes on low heat, stirring occasionally.", timerDuration: 600 },
    { id: 13, emoji: "🥔", description: "Uncover and add the fried potatoes." },
    { id: 14, emoji: "💧", description: "Pour in 2 cups hot water." },
    { id: 15, emoji: "🫕", description: "Cover and cook for 12-15 minutes on low heat.", timerDuration: 780 },
    { id: 16, emoji: "✅", description: "Add 1/4 tsp roasted cumin and a small pinch of sugar. Serve hot." },
  ],
};

/** Recipes that ship with the app. They are not copied into the phone's storage. */
export const BUILTIN_RECIPES: Recipe[] = [chickenCurryRecipe];

// ─────────────────────────────────────────────────────────────
//  Example JSON template shown in the import screen
// ─────────────────────────────────────────────────────────────

export const EXAMPLE_RECIPE_JSON = `{
  "id": "my-pasta-001",
  "name": "Creamy Pasta",
  "emoji": "🍝",
  "description": "Quick and creamy garlic pasta ready in 20 minutes.",
  "servings": "2",
  "ingredients": [
    { "name": "pasta", "amount": "250 g" },
    { "name": "garlic cloves", "amount": "4" },
    { "name": "salt" }
  ],
  "steps": [
    {
      "id": 1,
      "emoji": "💧",
      "description": "Boil a large pot of salted water.",
      "heat": "high"
    },
    {
      "id": 2,
      "emoji": "🍝",
      "description": "Cook the pasta.",
      "timerDuration": 480,
      "timerMax": 600,
      "doneWhen": "it still has a little bite"
    },
    {
      "id": 3,
      "emoji": "🧀",
      "description": "Toss with butter, garlic and parmesan. Serve immediately."
    }
  ]
}`;
