import { AnalysisError, AnalysisResultData, GraphemeAlignment } from './AnalysisResultData';

// Represents a single entry in the feedback results collection
export type FeedbackResultEntry = {
  analysisId: string;
  createdAt?: Date;
  status: string;
  feedback: AnalysisResultData;
  referenceText: string;
  graphemeAlignment: GraphemeAlignment[];
  errors: AnalysisError[];
};

// Represents aggregated feedback statistics of one day
export type DailyFeedbackStats = {
  date: Date;
  averageScore: number;
  averagePotentialIssues: number;
  averagePhonemeErrors: number;
};
