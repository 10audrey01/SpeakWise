import { useAuth } from '@/contexts/AuthContext';
import { getFeedbackHistory } from '@/services/feedbackHistoryService';
import { FeedbackResultEntry } from '@/types/feedbackHistoryData';
import { useEffect, useState } from 'react';

/**
 * Custom hook to fetch feedback history data from Firestore
 * @param days - Number of days to look back (default 7)
 * @returns Object containing data, loading state, error, and refetch function
 */
export default function useFeedbackHistory(dateRange: number = 28) {
  const [feedbackData, setFeedbackData] = useState<FeedbackResultEntry[] | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const { user } = useAuth();

  const fetchFeedbackHistory = async () => {
    try {
      setLoading(true);
      setError(null);

      if (!user) throw new Error('User not authenticated');

      const result = await getFeedbackHistory(user.uid, dateRange);
      setFeedbackData(result);
    } catch (error) {
      console.error('Error fetching feedback history:', error);
      setError('Failed to fetch feedback history');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchFeedbackHistory();
    } else {
      setFeedbackData(null);
    }
  }, [user]);

  const refetch = async () => {
    await fetchFeedbackHistory();
  };

  return { feedbackData, loading, error, refetch };
}
