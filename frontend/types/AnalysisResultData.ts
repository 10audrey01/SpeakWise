// A single phoneme evaluation
export type PhonemeResult = {
  phoneme: string;
  isCorrect: boolean;
  given: string;
  startCharIndex: number;
  endCharIndex: number;
};

// A word-level analysis, containing phoneme breakdown
export type WordResult = {
  word: string;
  isCorrect: boolean;
  startCharIndex: number;
  endCharIndex: number;
  phonemes: PhonemeResult[];
};

// The main analysis result payload
export type AnalysisResultData = {
  isCorrect: boolean;
  overallScore: number;
  potentialIssues: string[];
  words: WordResult[];
};

// The response if the job is still queued or processing
export type AnalysisJobStatusResponse = {
  analysisId: string;
  status: string;
  message: string;
};

// Grapheme-to-phoneme alignment
export type GraphemeAlignment = {
  wordIndex: number;
  phonemeIndex: number;
  phoneme: string;
  isCorrect: boolean;
  given: string;
  charRange: [number, number];
  graphemes: string;
};

// Error metadata
export type AnalysisError = {
  type: string; // e.g. "phoneme_mispronunciation"
  wordIndex: number;
  phonemeIndex: number;
  expected: string;
  observed: string;
  charRange: [number, number];
};

// Full API response when job is complete
export type AnalysisCompletedResponse = {
  analysisId: string;
  status: string;
  referenceText: string;
  feedback: AnalysisResultData;
  graphemeAlignment: GraphemeAlignment[];
  errors: AnalysisError[];
};
