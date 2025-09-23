import { collection, query, where, getDocs, Timestamp } from 'firebase/firestore';
import { db } from '../config/firebaseConfig';
import { FeedbackResultEntry } from '@/types/feedbackHistoryData';
import { AnalysisResultData } from '@/types/AnalysisResultData';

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

    const q = query(
      collection(db, `users/${userId}/feedbackResults`),
      where('createdAt', '>=', Timestamp.fromDate(pastDate)),
    );

    const snapshot = await getDocs(q);

    return snapshot.docs.map((doc) => ({
      analysisId: doc.id,
      createdAt: doc.data().createdAt.toDate(),
      result: doc.data().result.feedback as AnalysisResultData,
    }));
  } catch (error) {
    console.error('Error getting feedback results:', error);
    throw error;
  }
};
