import { useAuth } from '@/contexts/AuthContext';
import { getFeedbackHistory } from '@/services/feedbackHistoryService';
import { FeedbackResultEntry } from '@/types/feedbackHistoryData';
import { useEffect, useState } from 'react';

/**
 * Fetches and manages a user's feedback history from Firestore.
 * Requires an authenticated user; if not authenticated, data is reset to null.
 * 
 *
 * @param dateRange Number of days to look back, the default being 28
 * @returns { feedbackData, loading, error, refetch }
 */
export default function useFeedbackHistory(dateRange: number = 28) {
  const [feedbackData, setFeedbackData] = useState<FeedbackResultEntry[] | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const { user } = useAuth();

  const fetchFeedbackHistory = async () => {
    setLoading(true);
    setError(null);

    if (!user) {
      setFeedbackData(null);
      setError('User not authenticated');
      setLoading(false);
      return;
    }

    try {
      const result = await getFeedbackHistory(user.uid, dateRange);
      setFeedbackData(result);
    } catch {
      setError('Failed to fetch feedback history');
      setFeedbackData(null);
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
