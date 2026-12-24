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
//  Built-in: Village-Style Chicken Curry
//  Recipe by Banglar Rannaghor, written in our own words.
//  Amounts, times and heat are theirs; nothing is filled in.
// ─────────────────────────────────────────────────────────────

export const villageChickenCurry: Recipe = {
  id: "br-village-chicken-curry",
  name: "Village-Style Chicken Curry",
  emoji: "🍗",
  description: "Bone-in chicken and potatoes simmered with whole spices.",
  credit: {
    name: "Banglar Rannaghor",
    links: [
      { label: "Watch full video", url: "https://youtu.be/rV5geR7z7uk" },
      { label: "Written recipe", url: "https://www.banglarrannaghor.com/post/mouthwatering-bangladeshi-village-style-chicken-curry" },
    ],
  },
  video: { youtubeId: "rV5geR7z7uk", shape: "square" },
  ingredients: [
    { amount: "1 kg", name: "chicken, curry cut" },
    { amount: "2 medium", name: "potatoes, in small cubes" },
    { amount: "2 medium", name: "onions, thinly sliced" },
    { amount: "1 tbsp", name: "garlic paste" },
    { amount: "1 tbsp", name: "ginger paste" },
    { amount: "4 tbsp", name: "cooking oil" },
    { amount: "1¾ tsp", name: "salt (¼ + ½ + 1, to taste)" },
    { amount: "1 tsp", name: "turmeric (¼ + ¾)" },
    { amount: "½ tsp", name: "red chili powder" },
    { amount: "1 tsp", name: "Kashmiri chili powder" },
    { amount: "1½ tsp", name: "coriander powder" },
    { amount: "1 tsp", name: "cumin powder" },
    { amount: "½ tsp", name: "garam masala" },
    { amount: "¼ tsp", name: "roasted cumin" },
    { amount: "7", name: "cardamom pods" },
    { amount: "2 small", name: "cinnamon sticks" },
    { amount: "8", name: "cloves" },
    { amount: "3 small", name: "bay leaves" },
    { amount: "8-10", name: "black peppercorns" },
    { amount: "2 cups", name: "hot water, as needed" },
    { amount: "a small pinch", name: "sugar" },
  ],
  steps: [
    { id: 1, emoji: "🔥", description: "Heat 4 tbsp oil. Stir in ¼ tsp salt and ¼ tsp turmeric.", clip: { start: 8, end: 19 } },
    { id: 2, emoji: "🥔", description: "Fry the potato cubes. Take them out and keep them for step 11.", doneWhen: "light brown", clip: { start: 20, end: 29 } },
    { id: 3, emoji: "🧅", description: "In the same pan, cook the sliced onions with ½ tsp salt.", doneWhen: "golden", clip: { start: 30, end: 37 } },
    { id: 4, emoji: "🌿", description: "Add 7 cardamoms, 2 cinnamon sticks, 8 cloves, 3 bay leaves and 8-10 peppercorns. Keep stirring.", doneWhen: "browned and fragrant", clip: { start: 38, end: 49 } },
    { id: 5, emoji: "🧄", description: "Splash in a little water, then stir in 1 tbsp garlic paste and 1 tbsp ginger paste for 30-40 seconds.", timerDuration: 30, timerMax: 40, clip: { start: 50, end: 57 } },
    { id: 6, emoji: "🍗", description: "Add the chicken and mix. Add ¾ tsp turmeric, ½ tsp red chili, 1 tsp Kashmiri chili and 1 tsp salt.", clip: { start: 58, end: 83 } },
    { id: 7, emoji: "🥘", description: "Keep stirring for 5 minutes.", timerDuration: 300, heat: "medium", clip: { start: 84, end: 89 } },
    { id: 8, emoji: "🫕", description: "Put the lid on for 5 minutes so the chicken lets out its juices.", timerDuration: 300, heat: "low", clip: { start: 90, end: 95 } },
    { id: 9, emoji: "🌶️", description: "Take the lid off and mix. Add 1½ tsp coriander, 1 tsp cumin and ½ tsp garam masala.", clip: { start: 106, end: 117 } },
    { id: 10, emoji: "🫕", description: "Lid on for 10 minutes. Stir now and then.", timerDuration: 600, heat: "low", clip: { start: 118, end: 123 } },
    { id: 11, emoji: "💧", description: "Put the potatoes back. Add up to 2 cups hot water and taste for salt.", clip: { start: 124, end: 147 } },
    { id: 12, emoji: "🫕", description: "Lid on for 12-15 minutes.", timerDuration: 720, timerMax: 900, heat: "low", doneWhen: "the potatoes are tender (the recipe gives no separate check for the chicken)", clip: { start: 148, end: 153 } },
    { id: 13, emoji: "✅", description: "Mix in ¼ tsp roasted cumin and a very small pinch of sugar. Serve.", clip: { start: 160, end: 173 } },
  ],
};

/** The curry older versions shipped. It was missing the garlic and had no credit. */
export const OLD_CURRY_ID = "chicken-curry-builtin";

/** Recipes that ship with the app. They are not copied into the phone's storage. */
export const BUILTIN_RECIPES: Recipe[] = [villageChickenCurry];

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
