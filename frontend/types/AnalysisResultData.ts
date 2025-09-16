export type PhonemeError = {
  intended: string;
  given: string;
  position: number;
};

export type AnalysisResultData = {
  isCorrect: boolean;
  referenceText: string;
  phonemeTranscription?: string[];
  overallScore: number;
  potentialIssues: string[];
  phonemeErrors: PhonemeError[];
};

export type AnalysisJobStatusResponse = {
  analysisId: string;
  status: string;
  message: string;
};

export type AnalysisCompletedResponse = {
  analysisId: string;
  status: string;
  referenceText: string;
  result: AnalysisResultData;
};
