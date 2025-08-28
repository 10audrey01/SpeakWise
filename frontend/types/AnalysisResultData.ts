export type PhonemeError = {
  intended: string;
  given: string;
  position: number;
};
export type AnalysisResultData = {
  referenceText: string;
  overallScore: number;
  potentialIssues: string[];
  phonemeErrors: PhonemeError[];
};