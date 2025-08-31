import React from 'react';
import { StyleProp, Text, TextStyle } from 'react-native';
import type { PhonemeError } from '../types/AnalysisResultData';

/**
 * Normalise phoneme token to a plain ASCII-ish string for orthographic matching.
 * e.g. 'th_v' -> 'th', 'ā' -> 'a', 'ou' -> 'ou'
 *
 * @param token - The phoneme token to normalise.
 * @returns The normalised token.
 */
function normaliseToken(token: string): string {
  if (!token) return '';
  // remove suffixes like _v etc.
  const base = token.split('_')[0];
  const macronMap: Record<string, string> = { ā: 'a', ē: 'e', ī: 'i', ō: 'o', ū: 'u' };
  let s = base.replace(/./g, (c) => macronMap[c] ?? c);
  s = s.replace(/[^A-Za-z]/g, '').toLowerCase();
  return s;
}

/**
 * Levenshtein distance (small implementation).
 *
 * @param a - First string.
 * @param b - Second string.
 * @returns The Levenshtein distance between the two strings.
 */
function levenshtein(a: string, b: string): number {
  const al = a.length,
    bl = b.length;
  if (al === 0) return bl;
  if (bl === 0) return al;
  const dp: number[][] = Array.from({ length: al + 1 }, () => new Array(bl + 1).fill(0));
  for (let i = 0; i <= al; i++) dp[i][0] = i;
  for (let j = 0; j <= bl; j++) dp[0][j] = j;
  for (let i = 1; i <= al; i++) {
    for (let j = 1; j <= bl; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[al][bl];
}

/**
 * Get words and their start/end char indices in the original text.
 *
 * @param text - The input text.
 * @returns Array of objects with word, start, and end properties.
 */
function extractWords(text: string) {
  const results: { word: string; start: number; end: number }[] = [];
  const re = /[A-Za-z]+(?:'[A-Za-z]+)?/g;
  let m;

  while ((m = re.exec(text)) !== null) {
    results.push({ word: m[0], start: m.index, end: m.index + m[0].length - 1 });
  }
  return results;
}

/**
 * Align phoneme transcription (array of tokens) to the text.
 *
 * @param referenceText - The original reference text.
 * @param phonemes - Array of phoneme tokens in order.
 * @param maxPhonemesPerWord - Maximum phonemes to consider per word (to limit search space).
 * @returns an array align where align[i] = { phonemeIndex, startChar, endChar, token } or null if couldn't map.
 */
function alignPhonemesToText(referenceText: string, phonemes: string[], maxPhonemesPerWord = 8) {
  if (!phonemes || phonemes.length === 0) return [];
  const words = extractWords(referenceText);
  const plainTokens = phonemes.map(normaliseToken);
  const align: ({ phonemeIndex: number; start: number; end: number; token: string } | null)[] = new Array(
    phonemes.length,
  ).fill(null);

  let tokenPtr = 0;
  for (const w of words) {
    const wordNorm = w.word.toLowerCase();
    if (tokenPtr >= phonemes.length) break;

    // Try candidate counts of phonemes assigned to this word (1..max)
    let bestN = 1;
    let bestScore = Infinity;
    for (let n = 1; n <= maxPhonemesPerWord && tokenPtr + n <= phonemes.length; n++) {
      const concat = plainTokens.slice(tokenPtr, tokenPtr + n).join('');
      const score = levenshtein(concat, wordNorm) / Math.max(1, wordNorm.length);
      if (score < bestScore) {
        bestScore = score;
        bestN = n;
      }
      // quick break if exact match
      if (score === 0) break;
    }

    // Assign tokens [tokenPtr .. tokenPtr+bestN-1] to the characters of this word
    const assignedTokens = plainTokens.slice(tokenPtr, tokenPtr + bestN);
    // We'll now split the word characters across the assigned tokens by greedy local matching:
    let charPtr = 0;
    const chars = w.word;
    for (let k = 0; k < assignedTokens.length && tokenPtr + k < phonemes.length; k++) {
      const tokPlain = assignedTokens[k];
      // Minimum remaining characters to leave for the remaining tokens:
      const remainTokens = assignedTokens.length - (k + 1);
      const minLenForRest = remainTokens; // 1 char per remaining token as minimum
      let bestL = 1;
      let bestLocalScore = Infinity;
      const maxL = Math.max(1, chars.length - charPtr - minLenForRest);
      // try possible length for this token
      for (let l = 1; l <= maxL; l++) {
        const substr = chars.substr(charPtr, l).toLowerCase();
        const sc = levenshtein(tokPlain, substr) / Math.max(1, substr.length);
        if (sc < bestLocalScore) {
          bestLocalScore = sc;
          bestL = l;
        }
        if (sc === 0) break;
      }
      // Assign this token to the chosen substring
      const globalStart = w.start + charPtr;
      const globalEnd = w.start + charPtr + bestL - 1;
      align[tokenPtr + k] = {
        phonemeIndex: tokenPtr + k,
        start: globalStart,
        end: globalEnd,
        token: phonemes[tokenPtr + k],
      };
      charPtr += bestL;
    }

    tokenPtr += bestN;
  }

  // If any tokens remain unmapped, map them to successive single letters (fallback)
  let fallbackCharPtr = 0;
  // find first letter index in text
  while (fallbackCharPtr < referenceText.length && !/[A-Za-z]/.test(referenceText[fallbackCharPtr])) fallbackCharPtr++;
  for (let i = 0; i < align.length; i++) {
    if (align[i] == null) {
      // find next available letter index not used yet
      while (fallbackCharPtr < referenceText.length && !/[A-Za-z]/.test(referenceText[fallbackCharPtr]))
        fallbackCharPtr++;
      if (fallbackCharPtr < referenceText.length) {
        align[i] = { phonemeIndex: i, start: fallbackCharPtr, end: fallbackCharPtr, token: phonemes[i] };
        fallbackCharPtr++;
      } else {
        align[i] = null;
      }
    }
  }

  return align;
}

/**
 * HighlightedText component
 * - text: the original reference text
 * - errors: phoneme errors (position is phoneme index)
 * - phonemeTranscription: an array of phoneme tokens in-order for the whole phrase (required for accurate mapping)
 */
type Props = {
  text?: string;
  errors?: PhonemeError[];
  phonemeTranscription?: string[]; // e.g. ['th_v','e','k', ...]
  className?: string;
  style?: StyleProp<TextStyle>;
  errorStyle?: StyleProp<TextStyle>;
  givenStyle?: StyleProp<TextStyle>;
  mode?: 'target' | 'spoken';
};

/**
 * Highlight the reference text with errors by changing colour of the characters representing the incorrect phonemes.
 *
 * @param param0 - The props for the component.
 * @returns The rendered component.
 */
export const HighlightedText: React.FC<Props> = ({
  text = '',
  errors = [],
  phonemeTranscription,
  className,
  style,
  errorStyle,
  givenStyle,
  mode = 'target',
}) => {
  const align = React.useMemo(() => {
    if (!phonemeTranscription || phonemeTranscription.length === 0) return null;
    return alignPhonemesToText(text, phonemeTranscription);
  }, [text, phonemeTranscription]);

  // map errors positions to a lookup for quick access
  const errorByPhoneme = React.useMemo(() => {
    const m = new Map<number, PhonemeError>();
    for (const e of errors || []) {
      if (typeof e.position === 'number') {
        // subtract 1: position in errors is 1-indexed
        m.set(e.position - 1, e);
      }
    }
    return m;
  }, [errors]);

  // make a map from startChar -> aligned phoneme entry (so we can detect spans quickly)
  const startMap = React.useMemo(() => {
    const m = new Map<number, { phonemeIndex: number; start: number; end: number; token: string }>();
    if (align) {
      align.forEach((a) => {
        if (a) m.set(a.start, a);
      });
    }
    return m;
  }, [align]);

  // Render by walking through text and grouping mapped spans
  const elems: React.ReactNode[] = [];
  let i = 0;
  while (i < text.length) {
    const span = startMap.get(i);
    if (span) {
      const err = errorByPhoneme.get(span.phonemeIndex);
      if (err) {
        if (mode === 'spoken') {
          // render the "given" once for the whole span
          elems.push(
            <Text key={`${i}-err-given`} style={[{ fontWeight: '700', color: '#3b82f6' }, givenStyle]}>
              {err.given}
            </Text>,
          );
        } else {
          // highlight intended characters in the span
          elems.push(
            <Text key={`${i}-err-tgt`} style={[{ fontWeight: '700', color: '#ef4444' }, errorStyle]}>
              {text.slice(span.start, span.end + 1)}
            </Text>,
          );
        }
      } else {
        // not an error: render normally
        elems.push(<Text key={`${i}-norm`}>{text.slice(span.start, span.end + 1)}</Text>);
      }
      i = span.end + 1;
    } else {
      // normal character (space, punctuation, or letter not part of mapping start)
      elems.push(<Text key={i}>{text[i]}</Text>);
      i++;
    }
  }

  return (
    <Text className={className} style={style}>
      {elems}
    </Text>
  );
};
