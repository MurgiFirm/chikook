// ─────────────────────────────────────────────────────────────
//  Recipe data types
//  Everything optional stays empty when the source doesn't say.
// ─────────────────────────────────────────────────────────────

/** What the pot is doing. Each one has its colour. */
export type Stage = 'fry' | 'masala' | 'simmer' | 'finish';

export interface RecipeStep {
  id: number;
  description: string;
  emoji: string;
  timerDuration?: number; // seconds; omit if no timer
  timerMax?: number;      // top of a range such as 12-15 minutes, in seconds
  heat?: string;          // e.g. "medium-low"
  doneWhen?: string;      // what to look for
  descriptionBn?: string;
  doneWhenBn?: string;
  stage?: Stage;
  clip?: { start: number; end: number }; // seconds into the recipe's video
}

export interface Ingredient {
  name: string;
  amount?: string;
  nameBn?: string;
  amountBn?: string;
}

export type VideoShape = 'vertical' | 'square' | 'wide';

export interface Recipe {
  id: string;          // unique string, e.g. "chicken-curry-001"
  name: string;        // display name
  emoji: string;       // single emoji representing the dish
  description: string; // short description shown on the recipe card
  steps: RecipeStep[];
  nameBn?: string;
  descriptionBn?: string;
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
  nameBn: "গ্রাম্য স্টাইলে মুরগির ঝোল",
  emoji: "🍗",
  description: "Bone-in chicken and potatoes simmered with whole spices.",
  descriptionBn: "গোটা মসলায় হাড়সহ মুরগি আর আলুর ঝোল।",
  credit: {
    name: "Banglar Rannaghor",
    links: [
      { label: "Watch full video", url: "https://youtu.be/rV5geR7z7uk" },
      { label: "Written recipe", url: "https://www.banglarrannaghor.com/post/mouthwatering-bangladeshi-village-style-chicken-curry" },
    ],
  },
  video: { youtubeId: "rV5geR7z7uk", shape: "square" },
  ingredients: [
    { amount: "1 kg", name: "chicken, curry cut", nameBn: "মুরগি, ঝোলের টুকরো", amountBn: "১ কেজি" },
    { amount: "2 medium", name: "potatoes, in small cubes", nameBn: "আলু, ছোট টুকরো", amountBn: "২টি মাঝারি" },
    { amount: "2 medium", name: "onions, thinly sliced", nameBn: "পেঁয়াজ, মিহি কুচি", amountBn: "২টি মাঝারি" },
    { amount: "1 tbsp", name: "garlic paste", nameBn: "রসুন বাটা", amountBn: "১ টেবিল চামচ" },
    { amount: "1 tbsp", name: "ginger paste", nameBn: "আদা বাটা", amountBn: "১ টেবিল চামচ" },
    { amount: "4 tbsp", name: "cooking oil", nameBn: "রান্নার তেল", amountBn: "৪ টেবিল চামচ" },
    { amount: "1¾ tsp", name: "salt (¼ + ½ + 1, to taste)", nameBn: "লবণ (¼ + ½ + ১, স্বাদমতো)", amountBn: "১¾ চা চামচ" },
    { amount: "1 tsp", name: "turmeric (¼ + ¾)", nameBn: "হলুদ (¼ + ¾)", amountBn: "১ চা চামচ" },
    { amount: "½ tsp", name: "red chili powder", nameBn: "লাল মরিচ গুঁড়া", amountBn: "½ চা চামচ" },
    { amount: "1 tsp", name: "Kashmiri chili powder", nameBn: "কাশ্মীরি মরিচ গুঁড়া", amountBn: "১ চা চামচ" },
    { amount: "1½ tsp", name: "coriander powder", nameBn: "ধনিয়া গুঁড়া", amountBn: "১½ চা চামচ" },
    { amount: "1 tsp", name: "cumin powder", nameBn: "জিরা গুঁড়া", amountBn: "১ চা চামচ" },
    { amount: "½ tsp", name: "garam masala", nameBn: "গরম মসলা", amountBn: "½ চা চামচ" },
    { amount: "¼ tsp", name: "roasted cumin", nameBn: "ভাজা জিরা", amountBn: "¼ চা চামচ" },
    { amount: "7", name: "cardamom pods", nameBn: "এলাচ", amountBn: "৭টি" },
    { amount: "2 small", name: "cinnamon sticks", nameBn: "দারুচিনি", amountBn: "২টি ছোট" },
    { amount: "8", name: "cloves", nameBn: "লবঙ্গ", amountBn: "৮টি" },
    { amount: "3 small", name: "bay leaves", nameBn: "তেজপাতা", amountBn: "৩টি ছোট" },
    { amount: "8-10", name: "black peppercorns", nameBn: "গোলমরিচ", amountBn: "৮-১০টি" },
    { amount: "2 cups", name: "hot water, as needed", nameBn: "গরম পানি, দরকারমতো", amountBn: "২ কাপ" },
    { amount: "a small pinch", name: "sugar", nameBn: "চিনি", amountBn: "ছোট এক চিমটি" },
  ],
  steps: [
    { id: 1, emoji: "🔥", stage: "fry", description: "Heat 4 tbsp oil. Stir in ¼ tsp salt and ¼ tsp turmeric.", descriptionBn: "৪ টেবিল চামচ তেল গরম করুন। ¼ চা চামচ লবণ আর ¼ চা চামচ হলুদ দিয়ে নাড়ুন।", clip: { start: 8, end: 19 } },
    { id: 2, emoji: "🥔", stage: "fry", description: "Fry the potato cubes. Take them out and keep them for step 11.", descriptionBn: "আলুর টুকরোগুলো ভাজুন। তুলে রাখুন, ১১ নম্বর ধাপে লাগবে।", doneWhen: "light brown", doneWhenBn: "হালকা বাদামি", clip: { start: 20, end: 29 } },
    { id: 3, emoji: "🧅", stage: "fry", description: "In the same pan, cook the sliced onions with ½ tsp salt.", descriptionBn: "একই কড়াইয়ে পেঁয়াজ কুচি আর ½ চা চামচ লবণ দিয়ে ভাজুন।", doneWhen: "golden", doneWhenBn: "সোনালি", clip: { start: 30, end: 37 } },
    { id: 4, emoji: "🌿", stage: "fry", description: "Add 7 cardamoms, 2 cinnamon sticks, 8 cloves, 3 bay leaves and 8-10 peppercorns. Keep stirring.", descriptionBn: "৭টি এলাচ, ২ টুকরো দারুচিনি, ৮টি লবঙ্গ, ৩টি তেজপাতা আর ৮-১০টি গোলমরিচ দিন। নাড়তে থাকুন।", doneWhen: "browned and fragrant", doneWhenBn: "বাদামি আর সুগন্ধ বের হলে", clip: { start: 38, end: 49 } },
    { id: 5, emoji: "🧄", stage: "masala", description: "Splash in a little water, then stir in 1 tbsp garlic paste and 1 tbsp ginger paste for 30-40 seconds.", descriptionBn: "একটু পানি দিন, তারপর ১ টেবিল চামচ রসুন বাটা আর ১ টেবিল চামচ আদা বাটা দিয়ে ৩০-৪০ সেকেন্ড নাড়ুন।", timerDuration: 30, timerMax: 40, clip: { start: 50, end: 57 } },
    { id: 6, emoji: "🍗", stage: "masala", description: "Add the chicken and mix. Add ¾ tsp turmeric, ½ tsp red chili, 1 tsp Kashmiri chili and 1 tsp salt.", descriptionBn: "মুরগি দিয়ে মেশান। ¾ চা চামচ হলুদ, ½ চা চামচ লাল মরিচ, ১ চা চামচ কাশ্মীরি মরিচ আর ১ চা চামচ লবণ দিন।", clip: { start: 58, end: 83 } },
    { id: 7, emoji: "🥘", stage: "masala", description: "Keep stirring for 5 minutes.", descriptionBn: "৫ মিনিট নাড়তে থাকুন।", timerDuration: 300, heat: "medium", clip: { start: 84, end: 89 } },
    { id: 8, emoji: "🫕", stage: "simmer", description: "Put the lid on for 5 minutes so the chicken lets out its juices.", descriptionBn: "৫ মিনিট ঢেকে রাখুন, মুরগি থেকে পানি বের হবে।", timerDuration: 300, heat: "low", clip: { start: 90, end: 95 } },
    { id: 9, emoji: "🌶️", stage: "masala", description: "Take the lid off and mix. Add 1½ tsp coriander, 1 tsp cumin and ½ tsp garam masala.", descriptionBn: "ঢাকনা খুলে নাড়ুন। ১½ চা চামচ ধনিয়া, ১ চা চামচ জিরা আর ½ চা চামচ গরম মসলা দিন।", clip: { start: 106, end: 117 } },
    { id: 10, emoji: "🫕", stage: "simmer", description: "Lid on for 10 minutes. Stir now and then.", descriptionBn: "১০ মিনিট ঢেকে রাখুন। মাঝে মাঝে নাড়ুন।", timerDuration: 600, heat: "low", clip: { start: 118, end: 123 } },
    { id: 11, emoji: "💧", stage: "simmer", description: "Put the potatoes back. Add up to 2 cups hot water and taste for salt.", descriptionBn: "আলু ফিরিয়ে দিন। সর্বোচ্চ ২ কাপ গরম পানি দিন, লবণ চেখে নিন।", clip: { start: 124, end: 147 } },
    { id: 12, emoji: "🫕", stage: "simmer", description: "Lid on for 12-15 minutes.", descriptionBn: "১২-১৫ মিনিট ঢেকে রাখুন।", timerDuration: 720, timerMax: 900, heat: "low", doneWhen: "the potatoes are tender (the recipe gives no separate check for the chicken)", doneWhenBn: "আলু নরম হলে (মুরগির জন্য রেসিপিতে আলাদা করে কিছু বলা নেই)", clip: { start: 148, end: 153 } },
    { id: 13, emoji: "✅", stage: "finish", description: "Mix in ¼ tsp roasted cumin and a very small pinch of sugar. Serve.", descriptionBn: "¼ চা চামচ ভাজা জিরা আর খুব ছোট এক চিমটি চিনি মিশিয়ে নামান। পরিবেশন করুন।", clip: { start: 160, end: 173 } },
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
