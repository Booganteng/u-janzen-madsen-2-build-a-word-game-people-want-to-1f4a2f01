// Word Alchemy: the word list.
// Every compound here is a real English compound word, written as its two
// halves. The first half is the key; each entry names the second half, the
// full word and whether it is rare (longer, less obvious: worth double).
// Bases are the halves themselves: a base can open a compound (SUN in
// SUNFLOWER) or close one (FLOWER in SUNFLOWER), so one hand of cards can
// hide many discoveries, and one base can belong to several words.

export const COMPOUNDS = [
  // SUN
  { a: 'SUN', b: 'FLOWER', word: 'SUNFLOWER', rare: true },
  { a: 'SUN', b: 'SET', word: 'SUNSET', rare: false },
  { a: 'SUN', b: 'RISE', word: 'SUNRISE', rare: false },
  { a: 'SUN', b: 'LIGHT', word: 'SUNLIGHT', rare: false },
  { a: 'SUN', b: 'DAY', word: 'SUNDAY', rare: false },
  // MOON
  { a: 'MOON', b: 'LIGHT', word: 'MOONLIGHT', rare: true },
  { a: 'MOON', b: 'WALK', word: 'MOONWALK', rare: false },
  // STAR
  { a: 'STAR', b: 'FISH', word: 'STARFISH', rare: false },
  { a: 'STAR', b: 'LIGHT', word: 'STARLIGHT', rare: true },
  // FIRE
  { a: 'FIRE', b: 'FLY', word: 'FIREFLY', rare: false },
  { a: 'FIRE', b: 'WORK', word: 'FIREWORK', rare: false },
  { a: 'FIRE', b: 'PLACE', word: 'FIREPLACE', rare: true },
  { a: 'FIRE', b: 'SIDE', word: 'FIRESIDE', rare: false },
  // RAIN
  { a: 'RAIN', b: 'BOW', word: 'RAINBOW', rare: false },
  { a: 'RAIN', b: 'COAT', word: 'RAINCOAT', rare: false },
  { a: 'RAIN', b: 'DROP', word: 'RAINDROP', rare: false },
  // SNOW
  { a: 'SNOW', b: 'BALL', word: 'SNOWBALL', rare: false },
  { a: 'SNOW', b: 'MAN', word: 'SNOWMAN', rare: false },
  { a: 'SNOW', b: 'FLAKE', word: 'SNOWFLAKE', rare: true },
  // BUTTER
  { a: 'BUTTER', b: 'FLY', word: 'BUTTERFLY', rare: true },
  { a: 'BUTTER', b: 'CUP', word: 'BUTTERCUP', rare: true },
  { a: 'BUTTER', b: 'MILK', word: 'BUTTERMILK', rare: true },
  // CUP / CAKE
  { a: 'CUP', b: 'CAKE', word: 'CUPCAKE', rare: false },
  { a: 'CAKE', b: 'WALK', word: 'CAKEWALK', rare: false },
  // BOOK
  { a: 'BOOK', b: 'WORM', word: 'BOOKWORM', rare: false },
  { a: 'BOOK', b: 'SHOP', word: 'BOOKSHOP', rare: false },
  // BIRD / FISH
  { a: 'BIRD', b: 'CAGE', word: 'BIRDCAGE', rare: false },
  { a: 'FISH', b: 'BOWL', word: 'FISHBOWL', rare: false },
  // WORK
  { a: 'WORK', b: 'SHOP', word: 'WORKSHOP', rare: false },
  { a: 'WORK', b: 'HORSE', word: 'WORKHORSE', rare: true },
  // HOUSE
  { a: 'HOUSE', b: 'BOAT', word: 'HOUSEBOAT', rare: true },
  { a: 'HOUSE', b: 'HOLD', word: 'HOUSEHOLD', rare: true },
  { a: 'HOUSE', b: 'WORK', word: 'HOUSEWORK', rare: true },
  // BALL / LIGHT / DAY
  { a: 'BALL', b: 'ROOM', word: 'BALLROOM', rare: false },
  { a: 'LIGHT', b: 'HOUSE', word: 'LIGHTHOUSE', rare: true },
  { a: 'DAY', b: 'LIGHT', word: 'DAYLIGHT', rare: false },
  { a: 'DAY', b: 'DREAM', word: 'DAYDREAM', rare: false },
  // PLAY / FOOT
  { a: 'PLAY', b: 'GROUND', word: 'PLAYGROUND', rare: true },
  { a: 'FOOT', b: 'BALL', word: 'FOOTBALL', rare: false },
  { a: 'FOOT', b: 'STEP', word: 'FOOTSTEP', rare: false },
  // TEA
  { a: 'TEA', b: 'CUP', word: 'TEACUP', rare: false },
  { a: 'TEA', b: 'POT', word: 'TEAPOT', rare: false },
  // BIRTH / SEA / BEE
  { a: 'BIRTH', b: 'DAY', word: 'BIRTHDAY', rare: false },
  { a: 'SEA', b: 'SHELL', word: 'SEASHELL', rare: false },
  { a: 'BEE', b: 'HIVE', word: 'BEEHIVE', rare: false },
  // KEY / NOTE / PAN
  { a: 'KEY', b: 'BOARD', word: 'KEYBOARD', rare: false },
  { a: 'NOTE', b: 'BOOK', word: 'NOTEBOOK', rare: false },
  { a: 'PAN', b: 'CAKE', word: 'PANCAKE', rare: false },
  // HONEY / POP
  { a: 'HONEY', b: 'MOON', word: 'HONEYMOON', rare: true },
  { a: 'POP', b: 'CORN', word: 'POPCORN', rare: false },
  // BED / BATH
  { a: 'BED', b: 'ROOM', word: 'BEDROOM', rare: false },
  { a: 'BED', b: 'TIME', word: 'BEDTIME', rare: false },
  { a: 'BATH', b: 'ROOM', word: 'BATHROOM', rare: false },
  // SAND / MILK / GRAND
  { a: 'SAND', b: 'CASTLE', word: 'SANDCASTLE', rare: true },
  { a: 'MILK', b: 'SHAKE', word: 'MILKSHAKE', rare: true },
  { a: 'GRAND', b: 'MOTHER', word: 'GRANDMOTHER', rare: true },
  // FLOWER / BOARD / WALK / ROOM / NIGHT
  { a: 'FLOWER', b: 'POT', word: 'FLOWERPOT', rare: true },
  { a: 'BOARD', b: 'WALK', word: 'BOARDWALK', rare: true },
  { a: 'WALK', b: 'WAY', word: 'WALKWAY', rare: false },
  { a: 'ROOM', b: 'MATE', word: 'ROOMMATE', rare: false },
  { a: 'NIGHT', b: 'LIGHT', word: 'NIGHTLIGHT', rare: true },
];

/** Every base word that can appear on a card: each half of each compound. */
export const BASES = [...new Set(COMPOUNDS.flatMap((c) => [c.a, c.b]))].sort();

/** Look a pair up: returns the compound or null. Order does not matter. */
export function findCompound(first, second) {
  for (const c of COMPOUNDS) {
    if ((c.a === first && c.b === second) || (c.a === second && c.b === first)) return c;
  }
  return null;
}

/** Points for discovering a compound: 10 plus its length, doubled when rare. */
export function compoundPoints(compound) {
  const base = 10 + compound.word.length;
  return compound.rare ? base * 2 : base;
}

/** All compounds of one base, for the journal and the hint text. */
export function compoundsOf(base) {
  return COMPOUNDS.filter((c) => c.a === base || c.b === base);
}
