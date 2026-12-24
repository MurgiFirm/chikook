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

// ─────────────────────────────────────────────────────────────
//  Four more chicken recipes by Banglar Rannaghor, same rules.
//  Where the video and the written recipe differ, both are said.
// ─────────────────────────────────────────────────────────────

const byBanglarRannaghor = (youtubeId: string, page: string): Recipe["credit"] => ({
  name: "Banglar Rannaghor",
  links: [
    { label: "Watch full video", url: `https://youtu.be/${youtubeId}` },
    { label: "Written recipe", url: `https://www.banglarrannaghor.com/post/${page}` },
  ],
});

const onePanChicken: Recipe = {
  id: "br-one-pan-chicken-curry",
  name: "One-Pan Chicken Curry",
  emoji: "🍲",
  description: "No added water: the chicken and onions cook in their own juices.",
  credit: byBanglarRannaghor("wgqk0cZkv6Q", "easy-one-pan-chicken-curry-perfect-for-students-busy-weeknights"),
  video: { youtubeId: "wgqk0cZkv6Q", shape: "vertical" },
  ingredients: [
    { amount: "1 kg", name: "chicken, small curry cut" },
    { amount: "1 tsp", name: "salt" },
    { amount: "½", name: "lime, juice only" },
    { amount: "1½ tsp", name: "ginger paste" },
    { amount: "1 tbsp", name: "garlic paste" },
    { amount: "1 heaped tsp", name: "red chili powder" },
    { amount: "½ tsp", name: "turmeric" },
    { amount: "1 tsp", name: "coriander powder" },
    { amount: "½ tsp", name: "fennel powder (the video marks it optional)" },
    { amount: "1 tsp", name: "black pepper powder" },
    { amount: "1¼ tsp", name: "garam masala" },
    { amount: "5 tbsp", name: "cooking oil (1 for the marinade, 4 for the pan)" },
    { amount: "2 medium", name: "onions, thinly sliced (about 1 cup)" },
    { amount: "a big pinch", name: "salt for the onions (in the video only)" },
    { name: "thinly sliced ginger, to finish" },
    { amount: "3-4", name: "green chilies, slit" },
    { amount: "2 tbsp", name: "chopped coriander leaves" },
  ],
  steps: [
    { id: 1, emoji: "🥣", description: "Mix the chicken with 1 tsp salt, the lime juice, ginger and garlic pastes, all the dry spices and 1 tbsp oil. Leave it for at least 15-20 minutes.", timerDuration: 900, timerMax: 1200, clip: { start: 7, end: 35 } },
    { id: 2, emoji: "🧅", description: "Heat 4 tbsp oil and cook the sliced onions. The video adds a big pinch of salt here.", heat: "medium", doneWhen: "soft and see-through", clip: { start: 35, end: 51 } },
    { id: 3, emoji: "🍗", description: "Turn the heat up, add the chicken and keep stirring for about 5 minutes.", timerDuration: 300, heat: "medium-high", doneWhen: "the chicken has changed colour and the spices smell", clip: { start: 51, end: 71 } },
    { id: 4, emoji: "🫕", description: "Lowest heat, tight lid, no water. Cook 25 minutes and stir now and then so it doesn't stick.", timerDuration: 1500, heat: "lowest", doneWhen: "the chicken is tender, the gravy thick and the oil separated", clip: { start: 71, end: 85 } },
    { id: 5, emoji: "✅", description: "Once the chicken is fully cooked, add the ginger, green chilies and coriander leaves. Give it one last stir.", clip: { start: 85, end: 102 } },
  ],
};

const mamarKhichuri: Recipe = {
  id: "br-mamar-chicken-khichuri",
  name: "Mamar Chicken Khichuri",
  emoji: "🍛",
  description: "Old Dhaka style: chicken, rice and two kinds of dal in one pot.",
  soakTime: "moong dal 1 hour; masoor dal and rice 30 minutes",
  credit: byBanglarRannaghor("CpLF2KQZdNM", "mouthwatering-puran-dhakar-mamar-chicken-khichuri-recipe"),
  video: { youtubeId: "CpLF2KQZdNM", shape: "square" },
  ingredients: [
    { amount: "1.2 kg", name: "chicken, one whole bird in small curry cut" },
    { amount: "1 tbsp", name: "lemon juice" },
    { amount: "2 tsp", name: "salt, plus more to taste" },
    { amount: "1 tsp", name: "red chili powder" },
    { amount: "¾ tsp", name: "turmeric" },
    { amount: "¾ tsp", name: "garam masala" },
    { amount: "½ tsp", name: "cumin" },
    { amount: "½ tsp", name: "coriander" },
    { amount: "1½ tbsp", name: "garlic paste (28 g)" },
    { amount: "2 tbsp", name: "ginger paste (34 g)" },
    { amount: "1 tbsp", name: "cooking oil for the marinade" },
    { amount: "¼ cup + 2 tbsp", name: "cooking oil for the pot" },
    { amount: "2 medium", name: "onions, thinly sliced" },
    { amount: "½ tsp", name: "shah jeera (black cumin)" },
    { amount: "8", name: "cloves" },
    { amount: "2 small", name: "cinnamon sticks" },
    { amount: "4", name: "cardamom pods, slightly bruised" },
    { amount: "1", name: "bay leaf" },
    { amount: "¾ tsp", name: "pepper" },
    { amount: "3 pods", name: "black cardamom, powdered" },
    { amount: "⅛ tsp", name: "nutmeg" },
    { amount: "7-8", name: "green chilies" },
    { amount: "1", name: "tomato, chopped" },
    { amount: "½ cup", name: "moong dal, soaked 1 hour" },
    { amount: "¼ cup", name: "masoor dal, soaked 30 minutes" },
    { amount: "3 cups", name: "kalijeera rice, soaked 30 minutes" },
    { amount: "4 cups", name: "hot water" },
    { amount: "¾ tsp", name: "roasted cumin" },
    { amount: "2 tbsp", name: "fried onions" },
    { amount: "2 tbsp", name: "coriander leaves" },
  ],
  steps: [
    { id: 1, emoji: "🥣", description: "Soak the dals and rice. Mix the chicken with the lemon juice, 2 tsp salt, chili, turmeric, garam masala, cumin, coriander, garlic and ginger pastes and 1 tbsp oil. Marinate at least 30 minutes.", timerDuration: 1800, clip: { start: 4, end: 40 } },
    { id: 2, emoji: "🧅", description: "Heat ¼ cup plus 2 tbsp oil in a large pot and cook the onions, about 10 minutes.", timerDuration: 600, heat: "medium", doneWhen: "light brown", clip: { start: 40, end: 56 } },
    { id: 3, emoji: "🌿", description: "Add the shah jeera, cloves, cinnamon, cardamom and bay leaf. Stir for a minute.", timerDuration: 60, doneWhen: "fragrant", clip: { start: 56, end: 68 } },
    { id: 4, emoji: "🍗", description: "Add the chicken and fry it for 5 minutes.", timerDuration: 300, heat: "high", clip: { start: 68, end: 78 } },
    { id: 5, emoji: "🫕", description: "Put the lid on for 5 minutes.", timerDuration: 300, heat: "medium", clip: { start: 78, end: 82 } },
    { id: 6, emoji: "🌶️", description: "Stir in the pepper, black cardamom, nutmeg and green chilies.", clip: { start: 82, end: 108 } },
    { id: 7, emoji: "⏲️", description: "Cook 15 minutes, stirring now and then. The written recipe says medium heat; the video notes say medium-high.", timerDuration: 900, heat: "medium to medium-high", clip: { start: 108, end: 116 } },
    { id: 8, emoji: "🍚", description: "Mix in the tomato and both dals, then the drained rice.", clip: { start: 116, end: 146 } },
    { id: 9, emoji: "💧", description: "Pour in 4 cups hot water, add salt to taste and bring to a simmer.", clip: { start: 146, end: 158 } },
    { id: 10, emoji: "🫕", description: "Cover and cook 20 minutes on very low heat.", timerDuration: 1200, heat: "very low", doneWhen: "the rice and chicken are fully cooked", clip: { start: 158, end: 164 } },
    { id: 11, emoji: "✅", description: "Scatter the roasted cumin, fried onions and coriander leaves on top. Good with yogurt or raita.", clip: { start: 164, end: 174 } },
  ],
};

const chickenChaap: Recipe = {
  id: "br-dhakaiya-chicken-chaap",
  name: "Dhakaiya Chicken Chaap",
  emoji: "🍗",
  description: "Marinated bone-in chicken with a thin, crisp gram-flour crust.",
  servings: "4 pieces from 1 chicken",
  credit: byBanglarRannaghor("RVObVpUQjPE", "crispy-dhakaiya-chicken-chaap"),
  video: { youtubeId: "RVObVpUQjPE", shape: "vertical" },
  ingredients: [
    { amount: "1", name: "whole chicken, cut into 4 bone-in pieces" },
    { amount: "1½ tsp", name: "garlic paste" },
    { amount: "1½ tsp", name: "ginger paste" },
    { amount: "3 tbsp", name: "beresta (crispy fried onions), crushed" },
    { amount: "1½ tsp", name: "Kashmiri red chili powder" },
    { amount: "½ tsp", name: "roasted ground cumin" },
    { amount: "½ tsp", name: "ground coriander" },
    { amount: "¾ tsp", name: "salt, or to taste" },
    { amount: "1½ tbsp", name: "plain yogurt" },
    { amount: "1 tbsp", name: "lemon juice" },
    { amount: "¼ tsp", name: "black salt (bit lobon)" },
    { amount: "½ tsp", name: "kebab masala or garam masala" },
    { amount: "1 tbsp", name: "food-grade mustard oil" },
    { amount: "3 tbsp", name: "besan (gram flour)" },
    { amount: "1 tbsp", name: "cornstarch (cornflour)" },
    { name: "neutral oil, for shallow-frying" },
    { amount: "a pinch", name: "black salt or chaat masala, to serve" },
  ],
  steps: [
    { id: 1, emoji: "🍗", description: "Make a few shallow cuts in the thickest parts and spread the meat so each piece is evenly thick.", clip: { start: 18, end: 34 } },
    { id: 2, emoji: "🥣", description: "Mix the garlic, ginger, crushed fried onions, chili, cumin, coriander, salt, yogurt, lemon juice, black salt and kebab masala.", clip: { start: 36, end: 74 } },
    { id: 3, emoji: "🌶️", description: "Add the mustard oil and rub the marinade all over the chicken and into the cuts.", clip: { start: 124, end: 136 } },
    { id: 4, emoji: "⏲️", description: "Cover and refrigerate for at least 30 minutes.", timerDuration: 1800, clip: { start: 134, end: 138 } },
    { id: 5, emoji: "✨", description: "Just before frying, add the besan and cornstarch and toss until evenly coated.", clip: { start: 138, end: 150 } },
    { id: 6, emoji: "🔥", description: "Fry in batches in a heavy pan, turning now and then, about 15-20 minutes, longer for big pieces.", timerDuration: 900, timerMax: 1200, heat: "medium-low", doneWhen: "golden and crisp, and 74°C (165°F) in the thickest part of each piece, with the thermometer not touching bone", clip: { start: 150, end: 168 } },
    { id: 7, emoji: "✅", description: "Drain on a wire rack and sprinkle black salt or chaat masala while hot. Serve with luchi or paratha and raita.", clip: { start: 174, end: 180 } },
  ],
};

const morogPulao: Recipe = {
  id: "br-morog-pulao",
  name: "Morog Pulao",
  nameBn: "মোরগ পোলাও",
  emoji: "🍚",
  description: "The wedding-feast chicken pulao, made in one pot.",
  servings: "4 to 6",
  soakTime: "rice 30 minutes",
  credit: byBanglarRannaghor("bjzd8TP8qck", "the-perfect-morog-pulao-recipe"),
  video: { youtubeId: "bjzd8TP8qck", shape: "vertical" },
  ingredients: [
    { amount: "1", name: "whole chicken (about 3-3.5 lb), in 10 pieces" },
    { amount: "1 tsp", name: "white peppercorns" },
    { amount: "½ large", name: "mace blade (or 1 small)" },
    { amount: "1 medium", name: "cinnamon stick, to grind" },
    { amount: "2", name: "cloves" },
    { amount: "6-7", name: "green cardamom pods, to grind" },
    { amount: "½ tsp", name: "freshly grated nutmeg" },
    { amount: "2 tbsp", name: "blanched almonds" },
    { amount: "10", name: "raw cashews" },
    { amount: "6-7", name: "raisins" },
    { amount: "½ cup", name: "neutral cooking oil" },
    { amount: "2 cups", name: "onions, thinly sliced" },
    { amount: "1", name: "cinnamon stick, for the onions" },
    { amount: "3", name: "green cardamom pods, for the onions" },
    { amount: "1", name: "bay leaf" },
    { amount: "1 tbsp", name: "garlic paste" },
    { amount: "1¼ tbsp", name: "ginger paste" },
    { amount: "3 tbsp", name: "full-fat yogurt, well whisked" },
    { amount: "13-15", name: "whole green chilies (6-7 for the chicken, 7-8 for the rice)" },
    { amount: "¾ tsp", name: "kewra water (½ for the chicken, ¼ for the rice)" },
    { amount: "a generous pinch", name: "saffron" },
    { amount: "4 cups", name: "kalijeera rice (or chinigura or basmati), soaked 30 minutes and drained" },
    { amount: "½ cup + 6 cups", name: "water, the 6 cups hot" },
    { amount: "3 tbsp", name: "full-cream milk powder" },
    { amount: "½ tsp", name: "shahi jeera" },
    { amount: "3-4", name: "dried prunes (alu bukhara)" },
    { amount: "½ tsp", name: "sugar" },
    { amount: "3 tbsp", name: "ghee (the video says 2-4)" },
    { name: "salt, to taste (the video uses about 1½ tsp in the gravy)" },
  ],
  steps: [
    { id: 1, emoji: "🍗", description: "Cut the chicken into 10 medium pieces.", clip: { start: 10, end: 35 } },
    { id: 2, emoji: "🧅", description: "Heat ½ cup oil on medium-low. Add the onions, 1 cinnamon stick, 3 cardamoms and the bay leaf. Cover for 5 minutes to soften.", timerDuration: 300, heat: "low", clip: { start: 36, end: 44 } },
    { id: 3, emoji: "🌿", description: "Meanwhile grind the white pepper, mace, cinnamon, cloves and cardamom fine and add the nutmeg. Blend the almonds, cashews and raisins with a splash of water until smooth.", clip: { start: 44, end: 68 } },
    { id: 4, emoji: "🔥", description: "Lid off. Stir the onions often until well browned, then turn the heat low and take half of them out for later.", heat: "medium-high", doneWhen: "deep golden brown", clip: { start: 70, end: 78 } },
    { id: 5, emoji: "🧄", description: "Stir the garlic and ginger pastes into the pot for 30-40 seconds, then add a splash of water.", timerDuration: 30, timerMax: 40, doneWhen: "fragrant", clip: { start: 78, end: 86 } },
    { id: 6, emoji: "🥘", description: "Turn the heat back up, stir in the yogurt without stopping, then the nut paste, ground spices and salt. Cook about 2 minutes.", timerDuration: 120, doneWhen: "oil starts to separate", clip: { start: 86, end: 116 } },
    { id: 7, emoji: "🍗", description: "Add the chicken and 6-7 green chilies. Stir for 3-4 minutes to coat.", timerDuration: 180, timerMax: 240, heat: "medium", clip: { start: 116, end: 128 } },
    { id: 8, emoji: "🫕", description: "Add the fried onions you kept, ½ cup water, ½ tsp kewra and the saffron (the video adds those two after the lid comes off). Cover 25-30 minutes, stirring often and scraping the bottom.", timerDuration: 1500, timerMax: 1800, heat: "medium-low", doneWhen: "the chicken is tender and fully cooked through", clip: { start: 128, end: 144 } },
    { id: 9, emoji: "🍚", description: "Move the chicken and about half the gravy to a bowl and cover it. Stir the drained rice into what's left in the pot.", clip: { start: 164, end: 176 } },
    { id: 10, emoji: "💧", description: "Add 6 cups hot water, 7-8 green chilies, the milk powder, shahi jeera, prunes, ¼ tsp kewra and salt (the water should taste salty). Boil uncovered until the rice shows above the water.", heat: "high", doneWhen: "the rice surfaces above the liquid", clip: { start: 176, end: 194 } },
    { id: 11, emoji: "⏲️", description: "Cover tightly and leave it alone to steam for 15 minutes.", timerDuration: 900, heat: "lowest", clip: { start: 194, end: 200 } },
    { id: 12, emoji: "✨", description: "Fluff the rice gently, then add the sugar and ghee.", clip: { start: 200, end: 220 } },
    { id: 13, emoji: "✅", description: "Fold in the chicken and its gravy. Cover and rest off the heat for 5-10 minutes before serving.", timerDuration: 300, timerMax: 600, clip: { start: 220, end: 236 } },
  ],
};

/** The curry older versions shipped. It was missing the garlic and had no credit. */
export const OLD_CURRY_ID = "chicken-curry-builtin";

/** Recipes that ship with the app. They are not copied into the phone's storage. */
export const BUILTIN_RECIPES: Recipe[] = [
  villageChickenCurry,
  onePanChicken,
  mamarKhichuri,
  chickenChaap,
  morogPulao,
];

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
