// utils/phonemeUtils.ts

/** Lowercase & trim */
const norm = (s: string) => s.trim().toLowerCase();

/**
 * Map phonemes/graphemes to short syllable for TTS to pronounce.
 * GPT was used to assist in creating this specific mapping.
 */
export const PHONEME_CUES: Record<string, string> = {
  // =========================
  // VOWELS
  // =========================

  // Monophthongs
  i: 'e', // /iː/
  iː: 'ee',
  ɪ: 'ih', // sit
  e: 'eh',
  eː: 'eh',
  ɛ: 'eh', // dress
  æ: 'a',
  ə: 'uh', // schwa (about)
  ʌ: 'uh', // cup
  ɑ: 'ah',
  ɑː: 'ah',
  ɒ: 'o as in not', // BrE LOT
  ɔ: 'aw',
  ɔː: 'aw',
  u: 'oo',
  uː: 'oo',
  ʊ: 'u',
  ɜː: 'er', // BrE nurse
  ɚ: 'er', // AmE reduced r-colored
  ɝ: 'er', // AmE stressed r-colored

  // Diphthongs
  eɪ: 'ay', // face
  ei: 'ay',
  oʊ: 'oh', // goat (AmE)
  əʊ: 'oh', // goat (BrE/NZ)
  aɪ: 'eye', // price
  aʊ: 'ow', // mouth
  ɔɪ: 'oy', // choice

  // =========================
  // PULMONIC CONSONANTS
  // =========================

  // Stops
  p: 'pa',
  b: 'ba',
  t: 'ta',
  d: 'da',
  k: 'ka',
  g: 'ga',

  // Fricatives
  sh: 'sha', // ʃ
  ʃ: 'sha',
  zh: 'zha', // ʒ
  ʒ: 'zha',
  th: 'tha', // θ (voiceless)
  θ: 'tha',
  dh: 'dha', // ð (voiced)
  ð: 'dha',
  f: 'fa',
  v: 'va',
  s: 'saa',
  z: 'za',
  h: 'ha',

  // Nasals
  m: 'ma',
  n: 'na',
  ng: 'nga', // grapheme for ŋ
  ŋ: 'nga',

  // Approximants / Liquids / Glides
  r: 'ra',
  ɹ: 'ra',
  l: 'la',
  w: 'wa',
  y: 'ya', // /j/

  // =========================
  // NON-PULMONIC CONSONANTS
  // =========================
  // (none in current set)

  // =========================
  // OTHER SYMBOLS / ORTHOGRAPHIC CLUSTERS
  // =========================
  x: 'ksa', // letter 'x' fallback
  c: 'ka', // default hard 'c'
  ph: 'fa',
  qu: 'kwa',
  wh: 'wa', // change to "hwa" if you prefer /ʍ/

  // R-controlled clusters (quick cues)
  ar: 'ahr',
  or: 'awr',
  er: 'er',
  ir: 'eer',
  ur: 'er',
  air: 'air',
  ear: 'eer',

  // =========================
  // AFFRICATES
  // =========================
  ch: 'cha', // t͡ʃ
  tʃ: 'cha',
  j: 'ja', // /d͡ʒ/ (letter J)
  dʒ: 'ja',
};

/**
 * Return a TTS-friendly cue for a phoneme/grapheme.
 * - If we have a mapping, return it.
 * - If it's plain letters (e.g., "shh"), force a syllable by appending 'a'.
 * - Otherwise, fall back to a descriptive string.
 */
export const cueFor = (key: string): string => {
  const k = norm(key);
  if (PHONEME_CUES[k]) return PHONEME_CUES[k];

  if (/^[a-z]+$/.test(k)) return `${k}a`; // prevents spelling out letters
  return `the sound ${key}`;
};
