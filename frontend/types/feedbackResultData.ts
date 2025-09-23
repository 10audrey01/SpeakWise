import { AnalysisResultData } from './AnalysisResultData';

// Represents a single entry in the feedback results collection
export type FeedbackResultEntry = {
  analysisId: string;
  createdAt: Date;
  result: AnalysisResultData;
};
