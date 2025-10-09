import { AnalysisError, AnalysisResultData, GraphemeAlignment } from './AnalysisResultData';

/**
 * Single persisted feedback result stored under a user's `feedback` subcollection.
 * - `createdAt` is the client-side Date 
 * - `status` mirrors the job state
 */
export type FeedbackResultEntry = {
  analysisId: string;
  createdAt?: Date;
  status: string;
  feedback: AnalysisResultData;
  referenceText: string;
  graphemeAlignment: GraphemeAlignment[];
  errors: AnalysisError[];
};

/**
 * Aggregated daily feedback statistics used in Analytics screens.
 * - `date` is a plain Date 
 * - Averages are 0-100 
 */
export type DailyFeedbackStats = {
  date: Date;
  averageScore: number;
  averagePotentialIssues: number;
  averagePhonemeErrors: number;
};
