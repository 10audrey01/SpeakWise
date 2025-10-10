/**
 * A single phoneme evaluation within a word.
 * - Index fields point into the original reference text string.
 */
export type PhonemeResult = {
  phoneme: string;
  isCorrect: boolean;
  given: string;
  startCharIndex: number;
  endCharIndex: number;
};

/**
 * A word-level analysis record with the phoneme breakdown for that word.
 * `startCharIndex` and `endCharIndex` are inclusive character indices into the reference text.
 */
export type WordResult = {
  word: string;
  isCorrect: boolean;
  startCharIndex: number;
  endCharIndex: number;
  phonemes: PhonemeResult[];
};

/**
 * The primary analysis result payload summarizing correctness and details.
 * - `overallScore` is a 0-100 score (higher is better).
 * - `potentialIssues` holds human-readable flags (e.g., "pace", "intonation").
 */
export type AnalysisResultData = {
  isCorrect: boolean;
  overallScore: number;
  potentialIssues: string[];
  words: WordResult[];
};

/**
 * Response returned when a job is created or still in progress.
 * `status` typically includes values like "queued", "processing", or "completed".
 */
export type AnalysisJobStatusResponse = {
  analysisId: string;
  status: string;
  message: string;
};

/**
 * Grapheme-to-phoneme alignment record for highlighting specific character ranges.
 * - `charRange` is a tuple [startIndex, endIndex] inclusive in the reference text.
 * - `graphemes` contains the exact substring mapped to the `phoneme`.
 */
export type GraphemeAlignment = {
  wordIndex: number;
  phonemeIndex: number;
  phoneme: string;
  isCorrect: boolean;
  given: string;
  charRange: [number, number];
  graphemes: string;
};

/**
 * Structured error metadata pointing to specific mispronunciations or mismatches.
 * `type` may include values like "phoneme_mispronunciation".
 */
export type AnalysisError = {
  type: string; // e.g. "phoneme_mispronunciation"
  wordIndex: number;
  phonemeIndex: number;
  expected: string;
  observed: string;
  charRange: [number, number];
};

/**
 * Full API payload when the analysis job has finished processing.
 * - `result` contains overall metrics and per-word breakdowns.
 * - `graphemeAlignment` and `errors` provide detailed indexing for UI highlighting.
 */
export type AnalysisCompletedResponse = {
  analysisId: string;
  status: string;
  referenceText: string;
  result: AnalysisResultData;
  graphemeAlignment: GraphemeAlignment[];
  errors: AnalysisError[];
};
