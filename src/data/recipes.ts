// ─────────────────────────────────────────────────────────────
//  Recipe data types
//  Everything optional stays empty when the source doesn't say.
// ─────────────────────────────────────────────────────────────

/** What the pot is doing. Each one has its colour. */
export type Stage = 'prepare' | 'fry' | 'masala' | 'simmer' | 'finish';

export interface RecipeStep {
  id: number;
  description: string;
  timerDuration?: number; // seconds; omit if no timer
  timerMax?: number;      // top of a range such as 12-15 minutes, in seconds
  heat?: string;          // e.g. "medium-low"
  doneWhen?: string;      // what to look for
  descriptionBn?: string;
  doneWhenBn?: string;
  stage?: Stage;
  clip?: { start: number; end: number }; // seconds into the recipe's video
  add?: StepItem[];       // what goes in, when there is too much to say in the words
  note?: string;          // small print: a tip, or where the video and the written recipe differ
  noteBn?: string;
  skippable?: boolean;    // everything it adds can be left out
}

export interface StepItem {
  name: string;
  amount?: string;
  nameBn?: string;
  amountBn?: string;
  optional?: boolean;     // the bachelor version leaves it out
}

export interface Ingredient {
  name: string;
  amount?: string;
  nameBn?: string;
  amountBn?: string;
  /** The dish works without it: our suggestion, not the cook's. The ids of the steps that add it. */
  skipAt?: number[];
}

export type VideoShape = 'vertical' | 'square' | 'wide';

export interface Recipe {
  id: string;          // unique string, e.g. "chicken-curry-001"
  name: string;        // display name
  description: string; // short description shown on the recipe card
  steps: RecipeStep[];
  nameBn?: string;
  descriptionBn?: string;
  servings?: string;
  prepTime?: string;
  soakTime?: string;
  soakTimeBn?: string;
  ingredients?: Ingredient[];
  credit?: { name: string; links: { label: string; url: string }[] };
  video?: { youtubeId: string; shape: VideoShape };
  /** Which of YouTube's own pictures of the video shows the dish best, and the part of it to show. */
  picture?: { file: string; at?: string; zoom?: number };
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
  picture: { file: "maxres1", zoom: 1.03 },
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
    { amount: "1 tsp", name: "Kashmiri chili powder", nameBn: "কাশ্মীরি মরিচ গুঁড়া", amountBn: "১ চা চামচ", skipAt: [6] },
    { amount: "1½ tsp", name: "coriander powder", nameBn: "ধনিয়া গুঁড়া", amountBn: "১½ চা চামচ" },
    { amount: "1 tsp", name: "cumin powder", nameBn: "জিরা গুঁড়া", amountBn: "১ চা চামচ" },
    { amount: "½ tsp", name: "garam masala", nameBn: "গরম মসলা", amountBn: "½ চা চামচ" },
    { amount: "¼ tsp", name: "roasted cumin", nameBn: "ভাজা জিরা", amountBn: "¼ চা চামচ", skipAt: [13] },
    { amount: "7", name: "cardamom pods", nameBn: "এলাচ", amountBn: "৭টি", skipAt: [4] },
    { amount: "2 small", name: "cinnamon sticks", nameBn: "দারুচিনি", amountBn: "২টি ছোট", skipAt: [4] },
    { amount: "8", name: "cloves", nameBn: "লবঙ্গ", amountBn: "৮টি", skipAt: [4] },
    { amount: "3 small", name: "bay leaves", nameBn: "তেজপাতা", amountBn: "৩টি ছোট", skipAt: [4] },
    { amount: "8-10", name: "black peppercorns", nameBn: "গোলমরিচ", amountBn: "৮-১০টি", skipAt: [4] },
    { amount: "2 cups", name: "hot water, as needed", nameBn: "গরম পানি, দরকারমতো", amountBn: "২ কাপ" },
    { amount: "a small pinch", name: "sugar", nameBn: "চিনি", amountBn: "ছোট এক চিমটি", skipAt: [13] },
  ],
  steps: [
    { id: 1, stage: "fry", description: "Heat the oil. Stir in the salt and turmeric.", descriptionBn: "তেল গরম করুন। লবণ আর হলুদ দিয়ে নাড়ুন।", clip: { start: 8, end: 19 }, add: [
      { amount: "4 tbsp", name: "oil", nameBn: "তেল", amountBn: "৪ টেবিল চামচ" },
      { amount: "¼ tsp", name: "salt", nameBn: "লবণ", amountBn: "¼ চা চামচ" },
      { amount: "¼ tsp", name: "turmeric", nameBn: "হলুদ", amountBn: "¼ চা চামচ" },
    ] },
    { id: 2, stage: "fry", description: "Fry the potatoes. Set them aside for step 11.", descriptionBn: "আলু ভাজুন। তুলে রাখুন, ১১ নম্বর ধাপে লাগবে।", doneWhen: "light brown", doneWhenBn: "হালকা বাদামি", clip: { start: 20, end: 29 } },
    { id: 3, stage: "fry", description: "Fry the onions with ½ tsp salt in the same pan.", descriptionBn: "একই কড়াইয়ে ½ চা চামচ লবণ দিয়ে পেঁয়াজ ভাজুন।", doneWhen: "golden", doneWhenBn: "সোনালি", clip: { start: 30, end: 37 } },
    { id: 4, skippable: true, stage: "fry", description: "Add the whole spices. Keep stirring.", descriptionBn: "গোটা মসলা দিন। নাড়তে থাকুন।", doneWhen: "browned and fragrant", doneWhenBn: "বাদামি আর সুগন্ধ বের হলে", clip: { start: 38, end: 49 }, add: [
      { amount: "7", name: "cardamoms", nameBn: "এলাচ", amountBn: "৭টি", optional: true },
      { amount: "2 small", name: "cinnamon sticks", nameBn: "দারুচিনি", amountBn: "২টি ছোট", optional: true },
      { amount: "8", name: "cloves", nameBn: "লবঙ্গ", amountBn: "৮টি", optional: true },
      { amount: "3 small", name: "bay leaves", nameBn: "তেজপাতা", amountBn: "৩টি ছোট", optional: true },
      { amount: "8-10", name: "peppercorns", nameBn: "গোলমরিচ", amountBn: "৮-১০টি", optional: true },
    ] },
    { id: 5, stage: "masala", description: "Add a little water. Stir in the pastes for 30-40 seconds.", descriptionBn: "একটু পানি দিন। বাটা মসলা দিয়ে ৩০-৪০ সেকেন্ড নাড়ুন।", timerDuration: 30, timerMax: 40, clip: { start: 50, end: 57 }, add: [
      { amount: "1 tbsp", name: "garlic paste", nameBn: "রসুন বাটা", amountBn: "১ টেবিল চামচ" },
      { amount: "1 tbsp", name: "ginger paste", nameBn: "আদা বাটা", amountBn: "১ টেবিল চামচ" },
    ] },
    { id: 6, stage: "masala", description: "Mix in the chicken, then the spices.", descriptionBn: "মুরগি দিয়ে মেশান, তারপর মসলা দিন।", clip: { start: 58, end: 83 }, add: [
      { amount: "¾ tsp", name: "turmeric", nameBn: "হলুদ", amountBn: "¾ চা চামচ" },
      { amount: "½ tsp", name: "red chili", nameBn: "লাল মরিচ", amountBn: "½ চা চামচ" },
      { amount: "1 tsp", name: "Kashmiri chili", nameBn: "কাশ্মীরি মরিচ", amountBn: "১ চা চামচ", optional: true },
      { amount: "1 tsp", name: "salt", nameBn: "লবণ", amountBn: "১ চা চামচ" },
    ] },
    { id: 7, stage: "masala", description: "Keep stirring for 5 minutes.", descriptionBn: "৫ মিনিট নাড়তে থাকুন।", timerDuration: 300, heat: "medium", clip: { start: 84, end: 89 } },
    { id: 8, stage: "simmer", description: "Lid on for 5 minutes.", descriptionBn: "৫ মিনিট ঢেকে রাখুন।", timerDuration: 300, heat: "low", clip: { start: 90, end: 95 } },
    { id: 9, stage: "masala", description: "Lid off. Mix in the spices.", descriptionBn: "ঢাকনা খুলুন। মসলা দিয়ে মেশান।", clip: { start: 106, end: 117 }, add: [
      { amount: "1½ tsp", name: "coriander", nameBn: "ধনিয়া", amountBn: "১½ চা চামচ" },
      { amount: "1 tsp", name: "cumin", nameBn: "জিরা", amountBn: "১ চা চামচ" },
      { amount: "½ tsp", name: "garam masala", nameBn: "গরম মসলা", amountBn: "½ চা চামচ" },
    ] },
    { id: 10, stage: "simmer", description: "Lid on for 10 minutes. Stir now and then.", descriptionBn: "১০ মিনিট ঢেকে রাখুন। মাঝে মাঝে নাড়ুন।", timerDuration: 600, heat: "low", clip: { start: 118, end: 123 } },
    { id: 11, stage: "simmer", description: "Put the potatoes back. Add up to 2 cups hot water. Taste for salt.", descriptionBn: "আলু ফিরিয়ে দিন। সর্বোচ্চ ২ কাপ গরম পানি দিন। লবণ চেখে নিন।", clip: { start: 124, end: 147 } },
    { id: 12, stage: "simmer", description: "Lid on for 12-15 minutes.", descriptionBn: "১২-১৫ মিনিট ঢেকে রাখুন।", timerDuration: 720, timerMax: 900, heat: "low", doneWhen: "the potatoes are tender", doneWhenBn: "আলু নরম হলে", note: "The recipe gives no separate check for the chicken.", noteBn: "মুরগির জন্য রেসিপিতে আলাদা করে কিছু বলা নেই।", clip: { start: 148, end: 153 } },
    { id: 13, skippable: true, stage: "finish", description: "Mix these in and serve.", descriptionBn: "এগুলো মিশিয়ে পরিবেশন করুন।", clip: { start: 160, end: 173 }, add: [
      { amount: "¼ tsp", name: "roasted cumin", nameBn: "ভাজা জিরা", amountBn: "¼ চা চামচ", optional: true },
      { amount: "a small pinch", name: "sugar", nameBn: "চিনি", amountBn: "ছোট এক চিমটি", optional: true },
    ] },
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
  nameBn: "এক প্যানে মুরগির কারি",
  description: "No added water: the chicken and onions cook in their own juices.",
  descriptionBn: "আলাদা পানি ছাড়া, মুরগি আর পেঁয়াজের নিজের রসেই রান্না।",
  credit: byBanglarRannaghor("wgqk0cZkv6Q", "easy-one-pan-chicken-curry-perfect-for-students-busy-weeknights"),
  video: { youtubeId: "wgqk0cZkv6Q", shape: "vertical" },
  picture: { file: "oardefault", at: "50% 60%" },
  ingredients: [
    { amount: "1 kg", name: "chicken, small curry cut", nameBn: "মুরগি, ঝোলের ছোট টুকরো", amountBn: "১ কেজি" },
    { amount: "1 tsp", name: "salt", nameBn: "লবণ", amountBn: "১ চা চামচ" },
    { amount: "½", name: "lime, juice only", nameBn: "লেবু, শুধু রস", amountBn: "½টি", skipAt: [1] },
    { amount: "1½ tsp", name: "ginger paste", nameBn: "আদা বাটা", amountBn: "১½ চা চামচ" },
    { amount: "1 tbsp", name: "garlic paste", nameBn: "রসুন বাটা", amountBn: "১ টেবিল চামচ" },
    { amount: "1 heaped tsp", name: "red chili powder", nameBn: "লাল মরিচ গুঁড়া", amountBn: "উঁচু করে ১ চা চামচ" },
    { amount: "½ tsp", name: "turmeric", nameBn: "হলুদ", amountBn: "½ চা চামচ" },
    { amount: "1 tsp", name: "coriander powder", nameBn: "ধনিয়া গুঁড়া", amountBn: "১ চা চামচ" },
    { amount: "½ tsp", name: "fennel powder (the video marks it optional)", nameBn: "মৌরি গুঁড়া (ভিডিওতে না দিলেও চলে বলা আছে)", amountBn: "½ চা চামচ", skipAt: [1] },
    { amount: "1 tsp", name: "black pepper powder", nameBn: "গোলমরিচ গুঁড়া", amountBn: "১ চা চামচ", skipAt: [1] },
    { amount: "1¼ tsp", name: "garam masala", nameBn: "গরম মসলা", amountBn: "১¼ চা চামচ" },
    { amount: "5 tbsp", name: "cooking oil (1 for the marinade, 4 for the pan)", nameBn: "রান্নার তেল (মাখাতে ১, প্যানে ৪)", amountBn: "৫ টেবিল চামচ" },
    { amount: "2 medium", name: "onions, thinly sliced (about 1 cup)", nameBn: "পেঁয়াজ, মিহি কুচি (প্রায় ১ কাপ)", amountBn: "২টি মাঝারি" },
    { amount: "a big pinch", name: "salt for the onions (in the video only)", nameBn: "পেঁয়াজের জন্য লবণ (শুধু ভিডিওতে আছে)", amountBn: "বড় এক চিমটি" },
    { name: "thinly sliced ginger, to finish", nameBn: "মিহি আদা কুচি, শেষে দিতে", skipAt: [6] },
    { amount: "3-4", name: "green chilies, slit", nameBn: "কাঁচা মরিচ, চেরা", amountBn: "৩-৪টি" },
    { amount: "2 tbsp", name: "chopped coriander leaves", nameBn: "ধনেপাতা কুচি", amountBn: "২ টেবিল চামচ", skipAt: [6] },
  ],
  steps: [
    { id: 1, stage: "prepare", description: "Mix the chicken with all of these.", descriptionBn: "মুরগিতে এগুলো সব মাখান।", clip: { start: 7, end: 31 }, add: [
      { amount: "1 tsp", name: "salt", nameBn: "লবণ", amountBn: "১ চা চামচ" },
      { amount: "½", name: "lime, juiced", nameBn: "লেবুর রস", amountBn: "½টি", optional: true },
      { amount: "1½ tsp", name: "ginger paste", nameBn: "আদা বাটা", amountBn: "১½ চা চামচ" },
      { amount: "1 tbsp", name: "garlic paste", nameBn: "রসুন বাটা", amountBn: "১ টেবিল চামচ" },
      { amount: "1 heaped tsp", name: "red chili", nameBn: "লাল মরিচ", amountBn: "উঁচু ১ চা চামচ" },
      { amount: "½ tsp", name: "turmeric", nameBn: "হলুদ", amountBn: "½ চা চামচ" },
      { amount: "1 tsp", name: "coriander", nameBn: "ধনিয়া", amountBn: "১ চা চামচ" },
      { amount: "½ tsp", name: "fennel", nameBn: "মৌরি", amountBn: "½ চা চামচ", optional: true },
      { amount: "1 tsp", name: "black pepper", nameBn: "গোলমরিচ", amountBn: "১ চা চামচ", optional: true },
      { amount: "1¼ tsp", name: "garam masala", nameBn: "গরম মসলা", amountBn: "১¼ চা চামচ" },
      { amount: "1 tbsp", name: "oil", nameBn: "তেল", amountBn: "১ টেবিল চামচ" },
    ] },
    { id: 2, stage: "prepare", description: "Marinate for at least 15-20 minutes.", descriptionBn: "অন্তত ১৫-২০ মিনিট মেখে রেখে দিন।", timerDuration: 900, timerMax: 1200, clip: { start: 31, end: 35 } },
    { id: 3, stage: "fry", description: "Fry the onions in 4 tbsp oil.", descriptionBn: "৪ টেবিল চামচ তেলে পেঁয়াজ ভাজুন।", heat: "medium", doneWhen: "soft and see-through", doneWhenBn: "নরম আর স্বচ্ছ হলে", note: "The video adds a big pinch of salt here.", noteBn: "ভিডিওতে এখানে বড় এক চিমটি লবণ দেওয়া হয়।", clip: { start: 35, end: 51 } },
    { id: 4, stage: "masala", description: "Turn the heat up. Add the chicken and stir for about 5 minutes.", descriptionBn: "আঁচ বাড়িয়ে মুরগি দিন। প্রায় ৫ মিনিট নাড়ুন।", timerDuration: 300, heat: "medium-high", doneWhen: "the chicken has changed colour and the spices smell", doneWhenBn: "মুরগির রং বদলালে আর মসলার সুগন্ধ বের হলে", clip: { start: 51, end: 71 } },
    { id: 5, stage: "simmer", description: "Tight lid on, no water. Cook 25 minutes, stirring now and then.", descriptionBn: "শক্ত করে ঢেকে দিন, পানি নয়। ২৫ মিনিট রাঁধুন, মাঝে মাঝে নাড়ুন।", timerDuration: 1500, heat: "lowest", doneWhen: "the chicken is tender, the gravy thick and the oil separated", doneWhenBn: "মুরগি নরম, ঝোল ঘন আর তেল ওপরে উঠলে", clip: { start: 71, end: 85 } },
    { id: 6, stage: "finish", description: "Once the chicken is fully cooked, stir these in.", descriptionBn: "মুরগি পুরোপুরি সিদ্ধ হলে এগুলো দিয়ে নাড়ুন।", clip: { start: 85, end: 102 }, add: [
      { name: "sliced ginger", nameBn: "আদা কুচি", optional: true },
      { amount: "3-4", name: "green chilies, slit", nameBn: "চেরা কাঁচা মরিচ", amountBn: "৩-৪টি" },
      { amount: "2 tbsp", name: "coriander leaves", nameBn: "ধনেপাতা", amountBn: "২ টেবিল চামচ", optional: true },
    ] },
  ],
};

const mamarKhichuri: Recipe = {
  id: "br-mamar-chicken-khichuri",
  name: "Mamar Chicken Khichuri",
  nameBn: "মামার চিকেন খিচুড়ি",
  description: "Old Dhaka style: chicken, rice and two kinds of dal in one pot.",
  descriptionBn: "পুরান ঢাকার স্বাদে এক হাঁড়িতে মুরগি, চাল আর দুই রকম ডাল।",
  soakTime: "moong dal 1 hour, masoor dal and rice 30 minutes",
  soakTimeBn: "মুগ ডাল ১ ঘণ্টা, মসুর ডাল ও চাল ৩০ মিনিট",
  credit: byBanglarRannaghor("CpLF2KQZdNM", "mouthwatering-puran-dhakar-mamar-chicken-khichuri-recipe"),
  video: { youtubeId: "CpLF2KQZdNM", shape: "square" },
  picture: { file: "maxres3", zoom: 1.03 },
  ingredients: [
    { amount: "1.2 kg", name: "chicken, one whole bird in small curry cut", nameBn: "আস্ত মুরগি, ঝোলের ছোট টুকরো করে কাটা", amountBn: "১.২ কেজি" },
    { amount: "1 tbsp", name: "lemon juice", nameBn: "লেবুর রস", amountBn: "১ টেবিল চামচ", skipAt: [1] },
    { amount: "2 tsp", name: "salt, plus more to taste", nameBn: "লবণ, পরে স্বাদমতো আরও", amountBn: "২ চা চামচ" },
    { amount: "1 tsp", name: "red chili powder", nameBn: "লাল মরিচ গুঁড়া", amountBn: "১ চা চামচ" },
    { amount: "¾ tsp", name: "turmeric", nameBn: "হলুদ", amountBn: "¾ চা চামচ" },
    { amount: "¾ tsp", name: "garam masala", nameBn: "গরম মসলা", amountBn: "¾ চা চামচ" },
    { amount: "½ tsp", name: "cumin", nameBn: "জিরা", amountBn: "½ চা চামচ" },
    { amount: "½ tsp", name: "coriander", nameBn: "ধনিয়া", amountBn: "½ চা চামচ" },
    { amount: "1½ tbsp", name: "garlic paste (28 g)", nameBn: "রসুন বাটা (২৮ গ্রাম)", amountBn: "১½ টেবিল চামচ" },
    { amount: "2 tbsp", name: "ginger paste (34 g)", nameBn: "আদা বাটা (৩৪ গ্রাম)", amountBn: "২ টেবিল চামচ" },
    { amount: "1 tbsp", name: "cooking oil for the marinade", nameBn: "মাখানোর জন্য রান্নার তেল", amountBn: "১ টেবিল চামচ" },
    { amount: "¼ cup + 2 tbsp", name: "cooking oil for the pot", nameBn: "হাঁড়ির জন্য রান্নার তেল", amountBn: "¼ কাপ + ২ টেবিল চামচ" },
    { amount: "2 medium", name: "onions, thinly sliced", nameBn: "পেঁয়াজ, মিহি কুচি", amountBn: "২টি মাঝারি" },
    { amount: "½ tsp", name: "shah jeera (black cumin)", nameBn: "শাহি জিরা", amountBn: "½ চা চামচ", skipAt: [5] },
    { amount: "8", name: "cloves", nameBn: "লবঙ্গ", amountBn: "৮টি", skipAt: [5] },
    { amount: "2 small", name: "cinnamon sticks", nameBn: "দারুচিনি", amountBn: "২টি ছোট" },
    { amount: "4", name: "cardamom pods, slightly bruised", nameBn: "এলাচ, একটু থেঁতো করা", amountBn: "৪টি" },
    { amount: "1", name: "bay leaf", nameBn: "তেজপাতা", amountBn: "১টি" },
    { amount: "¾ tsp", name: "pepper", nameBn: "গোলমরিচ", amountBn: "¾ চা চামচ" },
    { amount: "3 pods", name: "black cardamom, powdered", nameBn: "কালো এলাচ, গুঁড়া করা", amountBn: "৩টি", skipAt: [8] },
    { amount: "⅛ tsp", name: "nutmeg", nameBn: "জায়ফল", amountBn: "⅛ চা চামচ", skipAt: [8] },
    { amount: "7-8", name: "green chilies", nameBn: "কাঁচা মরিচ", amountBn: "৭-৮টি" },
    { amount: "1", name: "tomato, chopped", nameBn: "টমেটো, কুচি", amountBn: "১টি" },
    { amount: "½ cup", name: "moong dal, soaked 1 hour", nameBn: "মুগ ডাল, ১ ঘণ্টা ভেজানো", amountBn: "½ কাপ" },
    { amount: "¼ cup", name: "masoor dal, soaked 30 minutes", nameBn: "মসুর ডাল, ৩০ মিনিট ভেজানো", amountBn: "¼ কাপ" },
    { amount: "3 cups", name: "kalijeera rice, soaked 30 minutes", nameBn: "কালিজিরা চাল, ৩০ মিনিট ভেজানো", amountBn: "৩ কাপ" },
    { amount: "4 cups", name: "hot water", nameBn: "গরম পানি", amountBn: "৪ কাপ" },
    { amount: "¾ tsp", name: "roasted cumin", nameBn: "ভাজা জিরা", amountBn: "¾ চা চামচ", skipAt: [13] },
    { amount: "2 tbsp", name: "fried onions", nameBn: "বেরেস্তা", amountBn: "২ টেবিল চামচ", skipAt: [13] },
    { amount: "2 tbsp", name: "coriander leaves", nameBn: "ধনেপাতা", amountBn: "২ টেবিল চামচ", skipAt: [13] },
  ],
  steps: [
    { id: 1, stage: "prepare", description: "Mix the chicken with all of these.", descriptionBn: "মুরগিতে এগুলো সব মাখান।", note: "Soak too: moong dal 1 hour, masoor dal and rice 30 minutes.", noteBn: "ভেজাতেও দিন: মুগ ডাল ১ ঘণ্টা, মসুর ডাল ও চাল ৩০ মিনিট।", clip: { start: 4, end: 36 }, add: [
      { amount: "1 tbsp", name: "lemon juice", nameBn: "লেবুর রস", amountBn: "১ টেবিল চামচ", optional: true },
      { amount: "2 tsp", name: "salt", nameBn: "লবণ", amountBn: "২ চা চামচ" },
      { amount: "1 tsp", name: "red chili", nameBn: "লাল মরিচ", amountBn: "১ চা চামচ" },
      { amount: "¾ tsp", name: "turmeric", nameBn: "হলুদ", amountBn: "¾ চা চামচ" },
      { amount: "¾ tsp", name: "garam masala", nameBn: "গরম মসলা", amountBn: "¾ চা চামচ" },
      { amount: "½ tsp", name: "cumin", nameBn: "জিরা", amountBn: "½ চা চামচ" },
      { amount: "½ tsp", name: "coriander", nameBn: "ধনিয়া", amountBn: "½ চা চামচ" },
      { amount: "1½ tbsp", name: "garlic paste", nameBn: "রসুন বাটা", amountBn: "১½ টেবিল চামচ" },
      { amount: "2 tbsp", name: "ginger paste", nameBn: "আদা বাটা", amountBn: "২ টেবিল চামচ" },
      { amount: "1 tbsp", name: "oil", nameBn: "তেল", amountBn: "১ টেবিল চামচ" },
    ] },
    { id: 2, stage: "prepare", description: "Marinate for at least 30 minutes.", descriptionBn: "অন্তত ৩০ মিনিট মেখে রেখে দিন।", timerDuration: 1800, clip: { start: 34, end: 40 } },
    { id: 3, stage: "fry", description: "Heat ¼ cup + 2 tbsp oil in a large pot. Add the onions.", descriptionBn: "বড় হাঁড়িতে ¼ কাপ + ২ টেবিল চামচ তেল গরম করুন। পেঁয়াজ দিন।", heat: "medium", clip: { start: 40, end: 48 } },
    { id: 4, stage: "fry", description: "Fry the onions for about 10 minutes.", descriptionBn: "প্রায় ১০ মিনিট পেঁয়াজ ভাজুন।", timerDuration: 600, heat: "medium", doneWhen: "light brown", doneWhenBn: "হালকা বাদামি হলে", clip: { start: 48, end: 56 } },
    { id: 5, stage: "fry", description: "Add the whole spices. Stir for a minute.", descriptionBn: "গোটা মসলা দিন। এক মিনিট নাড়ুন।", timerDuration: 60, doneWhen: "fragrant", doneWhenBn: "সুগন্ধ বের হলে", clip: { start: 56, end: 68 }, add: [
      { amount: "½ tsp", name: "shah jeera", nameBn: "শাহি জিরা", amountBn: "½ চা চামচ", optional: true },
      { amount: "8", name: "cloves", nameBn: "লবঙ্গ", amountBn: "৮টি", optional: true },
      { amount: "2 small", name: "cinnamon sticks", nameBn: "দারুচিনি", amountBn: "২টি ছোট" },
      { amount: "4", name: "cardamoms", nameBn: "এলাচ", amountBn: "৪টি" },
      { amount: "1", name: "bay leaf", nameBn: "তেজপাতা", amountBn: "১টি" },
    ] },
    { id: 6, stage: "masala", description: "Add the chicken. Fry for 5 minutes.", descriptionBn: "মুরগি দিয়ে ৫ মিনিট ভাজুন।", timerDuration: 300, heat: "high", clip: { start: 68, end: 78 } },
    { id: 7, stage: "simmer", description: "Lid on for 5 minutes.", descriptionBn: "৫ মিনিট ঢেকে রাখুন।", timerDuration: 300, heat: "medium", clip: { start: 78, end: 82 } },
    { id: 8, stage: "masala", description: "Stir these in.", descriptionBn: "এগুলো দিয়ে নাড়ুন।", clip: { start: 82, end: 108 }, add: [
      { amount: "¾ tsp", name: "pepper", nameBn: "গোলমরিচ", amountBn: "¾ চা চামচ" },
      { amount: "3 pods", name: "black cardamom, ground", nameBn: "কালো এলাচ গুঁড়া", amountBn: "৩টি", optional: true },
      { amount: "⅛ tsp", name: "nutmeg", nameBn: "জায়ফল", amountBn: "⅛ চা চামচ", optional: true },
      { amount: "7-8", name: "green chilies", nameBn: "কাঁচা মরিচ", amountBn: "৭-৮টি" },
    ] },
    { id: 9, stage: "simmer", description: "Cook 15 minutes. Stir now and then.", descriptionBn: "১৫ মিনিট রাঁধুন। মাঝে মাঝে নাড়ুন।", timerDuration: 900, heat: "medium", note: "The video notes say medium-high heat.", noteBn: "ভিডিওর বিবরণে মাঝারি-বেশি আঁচ বলা আছে।", clip: { start: 108, end: 116 } },
    { id: 10, stage: "simmer", description: "Mix in the tomato and dals, then the rice.", descriptionBn: "টমেটো আর ডাল মেশান, তারপর চাল দিন।", clip: { start: 116, end: 146 }, add: [
      { amount: "1", name: "tomato, chopped", nameBn: "টমেটো কুচি", amountBn: "১টি" },
      { amount: "½ cup", name: "moong dal", nameBn: "মুগ ডাল", amountBn: "½ কাপ" },
      { amount: "¼ cup", name: "masoor dal", nameBn: "মসুর ডাল", amountBn: "¼ কাপ" },
      { amount: "3 cups", name: "rice, drained", nameBn: "পানি ঝরানো চাল", amountBn: "৩ কাপ" },
    ] },
    { id: 11, stage: "simmer", description: "Add 4 cups hot water and salt to taste. Bring to a simmer.", descriptionBn: "৪ কাপ গরম পানি আর স্বাদমতো লবণ দিন। ফুটিয়ে নিন।", clip: { start: 146, end: 158 } },
    { id: 12, stage: "simmer", description: "Cover and cook 20 minutes.", descriptionBn: "ঢেকে ২০ মিনিট রান্না করুন।", timerDuration: 1200, heat: "very low", doneWhen: "the rice and chicken are fully cooked", doneWhenBn: "চাল আর মুরগি পুরোপুরি সিদ্ধ হলে", clip: { start: 158, end: 164 } },
    { id: 13, skippable: true, stage: "finish", description: "Scatter these on top.", descriptionBn: "এগুলো ওপরে ছড়িয়ে দিন।", note: "Good with yogurt or raita.", noteBn: "দই বা রায়তার সঙ্গে ভালো লাগে।", clip: { start: 164, end: 174 }, add: [
      { amount: "¾ tsp", name: "roasted cumin", nameBn: "ভাজা জিরা", amountBn: "¾ চা চামচ", optional: true },
      { amount: "2 tbsp", name: "fried onions", nameBn: "বেরেস্তা", amountBn: "২ টেবিল চামচ", optional: true },
      { amount: "2 tbsp", name: "coriander leaves", nameBn: "ধনেপাতা", amountBn: "২ টেবিল চামচ", optional: true },
    ] },
  ],
};

const chickenChaap: Recipe = {
  id: "br-dhakaiya-chicken-chaap",
  name: "Dhakaiya Chicken Chaap",
  nameBn: "ঢাকাইয়া চিকেন চাপ",
  description: "Marinated bone-in chicken with a thin, crisp gram-flour crust. Makes 4 pieces.",
  descriptionBn: "মসলায় মাখা হাড়সহ মুরগি, ওপরে বেসনের পাতলা মচমচে আবরণ। ৪ টুকরো হয়।",
  credit: byBanglarRannaghor("RVObVpUQjPE", "crispy-dhakaiya-chicken-chaap"),
  video: { youtubeId: "RVObVpUQjPE", shape: "vertical" },
  picture: { file: "maxresdefault", at: "38% 80%", zoom: 1.6 },
  ingredients: [
    { amount: "1", name: "whole chicken, cut into 4 bone-in pieces", nameBn: "আস্ত মুরগি, হাড়সহ ৪ টুকরো", amountBn: "১টি" },
    { amount: "1½ tsp", name: "garlic paste", nameBn: "রসুন বাটা", amountBn: "১½ চা চামচ" },
    { amount: "1½ tsp", name: "ginger paste", nameBn: "আদা বাটা", amountBn: "১½ চা চামচ" },
    { amount: "3 tbsp", name: "beresta (crispy fried onions), crushed", nameBn: "বেরেস্তা, গুঁড়া করা", amountBn: "৩ টেবিল চামচ", skipAt: [2] },
    { amount: "1½ tsp", name: "Kashmiri red chili powder", nameBn: "কাশ্মীরি মরিচ গুঁড়া", amountBn: "১½ চা চামচ" },
    { amount: "½ tsp", name: "roasted ground cumin", nameBn: "ভাজা জিরা গুঁড়া", amountBn: "½ চা চামচ", skipAt: [2] },
    { amount: "½ tsp", name: "ground coriander", nameBn: "ধনিয়া গুঁড়া", amountBn: "½ চা চামচ" },
    { amount: "¾ tsp", name: "salt, or to taste", nameBn: "লবণ, বা স্বাদমতো", amountBn: "¾ চা চামচ" },
    { amount: "1½ tbsp", name: "plain yogurt", nameBn: "টক দই", amountBn: "১½ টেবিল চামচ" },
    { amount: "1 tbsp", name: "lemon juice", nameBn: "লেবুর রস", amountBn: "১ টেবিল চামচ", skipAt: [2] },
    { amount: "¼ tsp", name: "black salt (bit lobon)", nameBn: "বিট লবণ", amountBn: "¼ চা চামচ", skipAt: [2] },
    { amount: "½ tsp", name: "kebab masala or garam masala", nameBn: "কাবাব মসলা বা গরম মসলা", amountBn: "½ চা চামচ" },
    { amount: "1 tbsp", name: "food-grade mustard oil", nameBn: "খাওয়ার উপযোগী সরিষার তেল", amountBn: "১ টেবিল চামচ" },
    { amount: "3 tbsp", name: "besan (gram flour)", nameBn: "বেসন", amountBn: "৩ টেবিল চামচ" },
    { amount: "1 tbsp", name: "cornstarch (cornflour)", nameBn: "কর্নফ্লাওয়ার", amountBn: "১ টেবিল চামচ" },
    { name: "neutral oil, for shallow-frying", nameBn: "সাধারণ রান্নার তেল, অল্প তেলে ভাজার জন্য" },
    { amount: "a pinch", name: "black salt or chaat masala, to serve", nameBn: "বিট লবণ বা চাট মসলা, পরিবেশনে", amountBn: "এক চিমটি", skipAt: [8] },
  ],
  steps: [
    { id: 1, stage: "prepare", description: "Cut lightly into the thick parts. Spread the meat evenly.", descriptionBn: "মোটা জায়গাগুলো হালকা চিরে নিন। মাংস সমান করে মেলে দিন।", clip: { start: 18, end: 34 } },
    { id: 2, stage: "prepare", description: "Mix the marinade.", descriptionBn: "মাখানোর মসলা মেশান।", clip: { start: 36, end: 74 }, add: [
      { amount: "1½ tsp", name: "garlic paste", nameBn: "রসুন বাটা", amountBn: "১½ চা চামচ" },
      { amount: "1½ tsp", name: "ginger paste", nameBn: "আদা বাটা", amountBn: "১½ চা চামচ" },
      { amount: "3 tbsp", name: "crushed fried onions", nameBn: "বেরেস্তা গুঁড়া", amountBn: "৩ টেবিল চামচ", optional: true },
      { amount: "1½ tsp", name: "Kashmiri chili", nameBn: "কাশ্মীরি মরিচ", amountBn: "১½ চা চামচ" },
      { amount: "½ tsp", name: "roasted cumin", nameBn: "ভাজা জিরা", amountBn: "½ চা চামচ", optional: true },
      { amount: "½ tsp", name: "coriander", nameBn: "ধনিয়া", amountBn: "½ চা চামচ" },
      { amount: "¾ tsp", name: "salt", nameBn: "লবণ", amountBn: "¾ চা চামচ" },
      { amount: "1½ tbsp", name: "yogurt", nameBn: "টক দই", amountBn: "১½ টেবিল চামচ" },
      { amount: "1 tbsp", name: "lemon juice", nameBn: "লেবুর রস", amountBn: "১ টেবিল চামচ", optional: true },
      { amount: "¼ tsp", name: "black salt", nameBn: "বিট লবণ", amountBn: "¼ চা চামচ", optional: true },
      { amount: "½ tsp", name: "kebab or garam masala", nameBn: "কাবাব বা গরম মসলা", amountBn: "½ চা চামচ" },
    ] },
    { id: 3, stage: "prepare", description: "Add 1 tbsp mustard oil. Rub the marinade all over and into the cuts.", descriptionBn: "১ টেবিল চামচ সরিষার তেল দিন। মসলা মুরগির সারা গায়ে আর চেরা জায়গায় মাখান।", clip: { start: 124, end: 136 } },
    { id: 4, stage: "prepare", description: "Cover. Refrigerate for at least 30 minutes.", descriptionBn: "ঢেকে অন্তত ৩০ মিনিট ফ্রিজে রাখুন।", timerDuration: 1800, clip: { start: 134, end: 138 } },
    { id: 5, stage: "prepare", description: "Just before frying, coat the chicken evenly.", descriptionBn: "ভাজার ঠিক আগে মুরগিতে সমান করে মাখান।", clip: { start: 138, end: 150 }, add: [
      { amount: "3 tbsp", name: "besan (gram flour)", nameBn: "বেসন", amountBn: "৩ টেবিল চামচ" },
      { amount: "1 tbsp", name: "cornstarch", nameBn: "কর্নফ্লাওয়ার", amountBn: "১ টেবিল চামচ" },
    ] },
    { id: 6, stage: "fry", description: "Heat neutral oil in a heavy pan.", descriptionBn: "ভারী প্যানে তেল গরম করুন।", heat: "medium-low", clip: { start: 150, end: 154 } },
    { id: 7, stage: "fry", description: "Fry in batches for 15-20 minutes, turning now and then.", descriptionBn: "কয়েকবারে ভাগ করে ১৫-২০ মিনিট ভাজুন, মাঝে মাঝে উল্টে দিন।", timerDuration: 900, timerMax: 1200, heat: "medium-low", doneWhen: "golden and crisp, and 74°C (165°F) in the thickest part of each piece, not touching bone", doneWhenBn: "সোনালি আর মচমচে, আর প্রতি টুকরোর সবচেয়ে মোটা জায়গায় ৭৪°C (১৬৫°F), হাড়ে না লাগিয়ে", note: "Big pieces take longer. Restart the timer for each batch.", noteBn: "বড় টুকরোয় আরও সময় লাগবে। প্রতিবার টাইমার নতুন করে চালু করুন।", clip: { start: 154, end: 168 } },
    { id: 8, stage: "finish", description: "Drain on a wire rack. Sprinkle black salt or chaat masala while hot.", descriptionBn: "তারের জালিতে তেল ঝরান। গরম থাকতেই বিট লবণ বা চাট মসলা ছিটান।", note: "Serve with luchi or paratha, and raita.", noteBn: "লুচি বা পরোটা আর রায়তার সঙ্গে পরিবেশন করুন।", clip: { start: 174, end: 180 } },
  ],
};

const morogPulao: Recipe = {
  id: "br-morog-pulao",
  name: "Morog Pulao",
  nameBn: "মোরগ পোলাও",
  description: "The wedding-feast chicken pulao, made in one pot.",
  descriptionBn: "বিয়েবাড়ির মোরগ পোলাও, এক হাঁড়িতে।",
  servings: "4-6",
  soakTime: "rice 30 minutes",
  soakTimeBn: "চাল ৩০ মিনিট",
  credit: byBanglarRannaghor("bjzd8TP8qck", "the-perfect-morog-pulao-recipe"),
  video: { youtubeId: "bjzd8TP8qck", shape: "vertical" },
  picture: { file: "maxresdefault", at: "0% 100%", zoom: 1.72 },
  ingredients: [
    { amount: "1", name: "whole chicken (about 3-3.5 lb), in 10 pieces", nameBn: "আস্ত মুরগি (প্রায় ৩-৩.৫ পাউন্ড), ১০ টুকরো", amountBn: "১টি" },
    { amount: "1 tsp", name: "white peppercorns", nameBn: "সাদা গোলমরিচ", amountBn: "১ চা চামচ", skipAt: [3] },
    { amount: "½ large", name: "mace blade (or 1 small)", nameBn: "জয়ত্রী (বা ছোট ১টি)", amountBn: "বড় ½টি", skipAt: [3] },
    { amount: "1 medium", name: "cinnamon stick, to grind", nameBn: "দারুচিনি, গুঁড়া করতে", amountBn: "১টি মাঝারি" },
    { amount: "2", name: "cloves", nameBn: "লবঙ্গ", amountBn: "২টি" },
    { amount: "6-7", name: "green cardamom pods, to grind", nameBn: "এলাচ, গুঁড়া করতে", amountBn: "৬-৭টি" },
    { amount: "½ tsp", name: "freshly grated nutmeg", nameBn: "জায়ফল, টাটকা কোরানো", amountBn: "½ চা চামচ", skipAt: [3] },
    { amount: "2 tbsp", name: "blanched almonds", nameBn: "খোসা ছাড়ানো কাঠবাদাম", amountBn: "২ টেবিল চামচ", skipAt: [4, 7] },
    { amount: "10", name: "raw cashews", nameBn: "কাঁচা কাজুবাদাম", amountBn: "১০টি", skipAt: [4, 7] },
    { amount: "6-7", name: "raisins", nameBn: "কিশমিশ", amountBn: "৬-৭টি", skipAt: [4, 7] },
    { amount: "½ cup", name: "neutral cooking oil", nameBn: "সাধারণ রান্নার তেল", amountBn: "½ কাপ" },
    { amount: "2 cups", name: "onions, thinly sliced", nameBn: "পেঁয়াজ, মিহি কুচি", amountBn: "২ কাপ" },
    { amount: "1", name: "cinnamon stick, for the onions", nameBn: "দারুচিনি, পেঁয়াজে দিতে", amountBn: "১টি" },
    { amount: "3", name: "green cardamom pods, for the onions", nameBn: "এলাচ, পেঁয়াজে দিতে", amountBn: "৩টি" },
    { amount: "1", name: "bay leaf", nameBn: "তেজপাতা", amountBn: "১টি" },
    { amount: "1 tbsp", name: "garlic paste", nameBn: "রসুন বাটা", amountBn: "১ টেবিল চামচ" },
    { amount: "1¼ tbsp", name: "ginger paste", nameBn: "আদা বাটা", amountBn: "১¼ টেবিল চামচ" },
    { amount: "3 tbsp", name: "full-fat yogurt, well whisked", nameBn: "ফুল ফ্যাট টক দই, ভালো করে ফেটানো", amountBn: "৩ টেবিল চামচ" },
    { amount: "13-15", name: "whole green chilies (6-7 for the chicken, 7-8 for the rice)", nameBn: "আস্ত কাঁচা মরিচ (মুরগিতে ৬-৭, চালে ৭-৮)", amountBn: "১৩-১৫টি" },
    { amount: "¾ tsp", name: "kewra water (½ for the chicken, ¼ for the rice)", nameBn: "কেওড়া জল (মুরগিতে ½, চালে ¼)", amountBn: "¾ চা চামচ", skipAt: [9, 11] },
    { amount: "a generous pinch", name: "saffron", nameBn: "জাফরান", amountBn: "বড় এক চিমটি", skipAt: [9] },
    { amount: "4 cups", name: "kalijeera rice (or chinigura or basmati), soaked 30 minutes and drained", nameBn: "কালিজিরা চাল (বা চিনিগুঁড়া বা বাসমতি), ৩০ মিনিট ভিজিয়ে পানি ঝরানো", amountBn: "৪ কাপ" },
    { amount: "½ cup + 6 cups", name: "water, the 6 cups hot", nameBn: "পানি, ৬ কাপ গরম", amountBn: "½ কাপ + ৬ কাপ" },
    { amount: "3 tbsp", name: "full-cream milk powder", nameBn: "ফুল ক্রিম গুঁড়া দুধ", amountBn: "৩ টেবিল চামচ" },
    { amount: "½ tsp", name: "shahi jeera", nameBn: "শাহি জিরা", amountBn: "½ চা চামচ", skipAt: [11] },
    { amount: "3-4", name: "dried prunes (alu bukhara)", nameBn: "আলুবোখারা", amountBn: "৩-৪টি", skipAt: [11] },
    { amount: "½ tsp", name: "sugar", nameBn: "চিনি", amountBn: "½ চা চামচ" },
    { amount: "3 tbsp", name: "ghee (the video says 2-4)", nameBn: "ঘি (ভিডিওতে ২-৪)", amountBn: "৩ টেবিল চামচ" },
    { name: "salt, to taste (the video uses about 1½ tsp in the gravy)", nameBn: "লবণ, স্বাদমতো (ভিডিওতে ঝোলে প্রায় ১½ চা চামচ)" },
  ],
  steps: [
    { id: 1, stage: "prepare", description: "Cut the chicken into 10 medium pieces.", descriptionBn: "মুরগি মাঝারি ১০ টুকরো করুন।", note: "Soak the rice for 30 minutes before step 10.", noteBn: "১০ নম্বর ধাপের আগে চাল ৩০ মিনিট ভেজাতে হবে।", clip: { start: 10, end: 35 } },
    { id: 2, stage: "fry", description: "Heat the oil. Add the onions and whole spices.", descriptionBn: "তেল গরম করুন। পেঁয়াজ আর গোটা মসলা দিন।", heat: "medium-low", clip: { start: 36, end: 42 }, add: [
      { amount: "½ cup", name: "oil", nameBn: "তেল", amountBn: "½ কাপ" },
      { amount: "2 cups", name: "sliced onions", nameBn: "পেঁয়াজ কুচি", amountBn: "২ কাপ" },
      { amount: "1", name: "cinnamon stick", nameBn: "দারুচিনি", amountBn: "১টি" },
      { amount: "3", name: "cardamoms", nameBn: "এলাচ", amountBn: "৩টি" },
      { amount: "1", name: "bay leaf", nameBn: "তেজপাতা", amountBn: "১টি" },
    ] },
    { id: 3, stage: "fry", description: "Cover for 5 minutes. Meanwhile, grind the spices.", descriptionBn: "৫ মিনিট ঢেকে রাখুন। এর মধ্যে মসলা গুঁড়া করুন।", timerDuration: 300, heat: "low", clip: { start: 42, end: 70 }, add: [
      { amount: "1 tsp", name: "white pepper", nameBn: "সাদা গোলমরিচ", amountBn: "১ চা চামচ", optional: true },
      { amount: "½ large", name: "mace blade", nameBn: "জয়ত্রী", amountBn: "বড় ½টি", optional: true },
      { amount: "1 medium", name: "cinnamon stick", nameBn: "দারুচিনি", amountBn: "১টি মাঝারি" },
      { amount: "2", name: "cloves", nameBn: "লবঙ্গ", amountBn: "২টি" },
      { amount: "6-7", name: "cardamoms", nameBn: "এলাচ", amountBn: "৬-৭টি" },
      { amount: "½ tsp", name: "grated nutmeg", nameBn: "কোরানো জায়ফল", amountBn: "½ চা চামচ", optional: true },
    ] },
    { id: 4, skippable: true, stage: "prepare", description: "Blend smooth with a splash of water.", descriptionBn: "একটু পানি দিয়ে মিহি করে বেটে নিন।", clip: { start: 94, end: 100 }, add: [
      { amount: "2 tbsp", name: "almonds", nameBn: "কাঠবাদাম", amountBn: "২ টেবিল চামচ", optional: true },
      { amount: "10", name: "cashews", nameBn: "কাজু", amountBn: "১০টি", optional: true },
      { amount: "6-7", name: "raisins", nameBn: "কিশমিশ", amountBn: "৬-৭টি", optional: true },
    ] },
    { id: 5, stage: "fry", description: "Lid off. Brown the onions, stirring often. Then turn the heat low and take half out for step 9.", descriptionBn: "ঢাকনা খুলে ঘন ঘন নেড়ে পেঁয়াজ বাদামি করুন। আঁচ কমিয়ে অর্ধেক তুলে রাখুন, ৯ নম্বর ধাপে লাগবে।", heat: "medium-high", doneWhen: "deep golden brown", doneWhenBn: "গাঢ় সোনালি-বাদামি হলে", clip: { start: 70, end: 78 } },
    { id: 6, stage: "masala", description: "Stir in the pastes for 30-40 seconds, then a splash of water.", descriptionBn: "বাটা মসলা দিয়ে ৩০-৪০ সেকেন্ড নাড়ুন, তারপর একটু পানি দিন।", timerDuration: 30, timerMax: 40, heat: "low", doneWhen: "fragrant", doneWhenBn: "সুগন্ধ বের হলে", clip: { start: 78, end: 86 }, add: [
      { amount: "1 tbsp", name: "garlic paste", nameBn: "রসুন বাটা", amountBn: "১ টেবিল চামচ" },
      { amount: "1¼ tbsp", name: "ginger paste", nameBn: "আদা বাটা", amountBn: "১¼ টেবিল চামচ" },
    ] },
    { id: 7, stage: "masala", description: "Heat back up. Stir in the yogurt without stopping, then the rest. Cook about 2 minutes.", descriptionBn: "আঁচ বাড়ান। নাড়া না থামিয়ে দই দিন, তারপর বাকিগুলো। প্রায় ২ মিনিট কষান।", timerDuration: 120, doneWhen: "oil starts to separate", doneWhenBn: "তেল আলাদা হতে শুরু করলে", clip: { start: 86, end: 116 }, add: [
      { amount: "3 tbsp", name: "yogurt", nameBn: "টক দই", amountBn: "৩ টেবিল চামচ" },
      { name: "nut paste", nameBn: "বাদাম বাটা", optional: true },
      { name: "ground spices", nameBn: "গুঁড়া মসলা" },
      { amount: "to taste", name: "salt", nameBn: "লবণ", amountBn: "স্বাদমতো" },
    ] },
    { id: 8, stage: "masala", description: "Add the chicken and 6-7 green chilies. Stir for 3-4 minutes.", descriptionBn: "মুরগি আর ৬-৭টি কাঁচা মরিচ দিন। ৩-৪ মিনিট নাড়ুন।", timerDuration: 180, timerMax: 240, heat: "medium", clip: { start: 116, end: 128 } },
    { id: 9, stage: "simmer", description: "Add these. Cover for 25-30 minutes. Stir often, scraping the bottom.", descriptionBn: "এগুলো দিন। ২৫-৩০ মিনিট ঢেকে রাখুন। তলা ঘষে ঘন ঘন নাড়ুন।", timerDuration: 1500, timerMax: 1800, heat: "medium-low", doneWhen: "the chicken is tender and fully cooked through", doneWhenBn: "মুরগি নরম আর ভেতর পর্যন্ত সিদ্ধ হলে", note: "The video adds kewra and saffron after the lid comes off.", noteBn: "ভিডিওতে কেওড়া জল আর জাফরান ঢাকনা খোলার পর দেওয়া হয়।", clip: { start: 128, end: 144 }, add: [
      { name: "fried onions", nameBn: "তুলে রাখা পেঁয়াজ" },
      { amount: "½ cup", name: "water", nameBn: "পানি", amountBn: "½ কাপ" },
      { amount: "½ tsp", name: "kewra water", nameBn: "কেওড়া জল", amountBn: "½ চা চামচ", optional: true },
      { amount: "a big pinch", name: "saffron", nameBn: "জাফরান", amountBn: "বড় এক চিমটি", optional: true },
    ] },
    { id: 10, stage: "simmer", description: "Take out the chicken and about half the gravy. Cover the bowl. Stir the drained rice into the pot.", descriptionBn: "মুরগি আর প্রায় অর্ধেক ঝোল বাটিতে তুলে ঢেকে রাখুন। হাঁড়িতে পানি ঝরানো চাল দিয়ে নাড়ুন।", clip: { start: 164, end: 176 } },
    { id: 11, stage: "simmer", description: "Add these. Boil without a lid.", descriptionBn: "এগুলো দিন। ঢাকনা ছাড়া ফোটান।", heat: "high", doneWhen: "the rice shows above the water", doneWhenBn: "চাল পানির ওপরে দেখা গেলে", note: "The water should taste salty.", noteBn: "পানি নোনতা লাগবে।", clip: { start: 176, end: 194 }, add: [
      { amount: "6 cups", name: "hot water", nameBn: "গরম পানি", amountBn: "৬ কাপ" },
      { amount: "7-8", name: "green chilies", nameBn: "কাঁচা মরিচ", amountBn: "৭-৮টি" },
      { amount: "3 tbsp", name: "milk powder", nameBn: "গুঁড়া দুধ", amountBn: "৩ টেবিল চামচ" },
      { amount: "½ tsp", name: "shahi jeera", nameBn: "শাহি জিরা", amountBn: "½ চা চামচ", optional: true },
      { amount: "3-4", name: "prunes", nameBn: "আলুবোখারা", amountBn: "৩-৪টি", optional: true },
      { amount: "¼ tsp", name: "kewra water", nameBn: "কেওড়া জল", amountBn: "¼ চা চামচ", optional: true },
      { amount: "to taste", name: "salt", nameBn: "লবণ", amountBn: "স্বাদমতো" },
    ] },
    { id: 12, stage: "simmer", description: "Cover tightly. Steam for 15 minutes, no stirring.", descriptionBn: "শক্ত করে ঢেকে ১৫ মিনিট দমে রাখুন, নাড়বেন না।", timerDuration: 900, heat: "lowest", clip: { start: 194, end: 200 } },
    { id: 13, stage: "finish", description: "Fluff the rice gently. Add ½ tsp sugar and 3 tbsp ghee.", descriptionBn: "পোলাও আলতো করে ঝরঝরে করুন। ½ চা চামচ চিনি আর ৩ টেবিল চামচ ঘি দিন।", clip: { start: 200, end: 220 } },
    { id: 14, stage: "finish", description: "Fold in the chicken and gravy. Heat off.", descriptionBn: "মুরগি আর ঝোল আলতো করে মেশান। চুলা বন্ধ করুন।", clip: { start: 220, end: 236 } },
    { id: 15, stage: "finish", description: "Cover and rest for 5-10 minutes.", descriptionBn: "ঢেকে ৫-১০ মিনিট রাখুন।", timerDuration: 300, timerMax: 600, clip: { start: 232, end: 236 } },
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
      "stage": "simmer",
      "description": "Boil a large pot of salted water.",
      "heat": "high"
    },
    {
      "id": 2,
      "description": "Cook the pasta.",
      "timerDuration": 480,
      "timerMax": 600,
      "doneWhen": "it still has a little bite"
    },
    {
      "id": 3,
      "description": "Toss with butter, garlic and parmesan. Serve immediately."
    }
  ]
}`;
