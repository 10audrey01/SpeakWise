import { AnalysisResultData } from './AnalysisResultData';

// Represents a single entry in the feedback results collection
export type FeedbackResultEntry = {
  analysisId: string;
  createdAt: Date;
  result: AnalysisResultData;
};

// Represents aggregated feedback statistics of one day
export type DailyFeedbackStats = {
  date: Date;
  averageScore: number;
  averagePotentialIssues: number;
  averagePhonemeErrors: number;
};
