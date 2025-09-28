import { AnalysisResultData } from '@/types/AnalysisResultData';
import { FeedbackResultEntry } from '@/types/feedbackHistoryData';
import { collection, getDocs, query, Timestamp, where } from 'firebase/firestore';
import { db } from '../config/firebaseConfig';

/**
 * Gets feedback results for a user from the last `days` days (default 7)
 * @param userId - The user ID
 * @param days - Number of days to look back (default 7)
 * @returns Promise<AnalysisResultEntry[]> - Array of feedback results
 */
export const getFeedbackHistory = async (userId: string, days: number = 7): Promise<FeedbackResultEntry[]> => {
  try {
    const now = new Date();
    const pastDate = new Date();
    pastDate.setDate(now.getDate() - days);

    const q = query(collection(db, `users/${userId}/feedback`), where('createdAt', '>=', Timestamp.fromDate(pastDate)));

    const snapshot = await getDocs(q);

    return snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        analysisId: doc.id,
        createdAt: data.createdAt.toDate(),
        result: data.result.feedback as AnalysisResultData,
        feedback: data.feedback,
        referenceText: data.referenceText,
        graphemeAlignment: data.graphemeAlignment,
        errors: data.errors,
      };
    });
  } catch (error) {
    console.error('Error getting feedback results:', error);
    throw error;
  }
};
