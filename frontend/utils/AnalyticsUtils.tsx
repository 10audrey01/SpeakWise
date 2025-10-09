import { DailyFeedbackStats, FeedbackResultEntry } from '@/types/feedbackHistoryData';

/**
 * Calculate daily aggregates from raw feedback entries.
 * - Groups entries by local date 
 * - Computes averages for score, potential issues count, and phoneme errors per day.
 * - Returns data sorted ascending
 *
 * @param feedbackData Array of feedback result entries.
 * @returns Array of daily feedback statistics.
 */
export function calculateDailyFeedbackStats(feedbackData: FeedbackResultEntry[]): DailyFeedbackStats[] {
  if (!feedbackData || feedbackData.length === 0) return [];

  // Group by date (ignoring time)
  const grouped: Record<string, FeedbackResultEntry[]> = feedbackData.reduce(
    (acc, entry) => {
      const dateKey = entry.createdAt ? entry.createdAt.toISOString().split('T')[0] : 'Invalid Date'; // 'YYYY-MM-DD'
      if (!acc[dateKey]) acc[dateKey] = [];
      acc[dateKey].push(entry);
      return acc;
    },
    {} as Record<string, FeedbackResultEntry[]>,
  );

  // Compute averages per day
  const dailyStats: DailyFeedbackStats[] = Object.entries(grouped).map(([dateStr, entries]) => {
    const count = entries.length;
    const totalScore = entries.reduce((sum, e) => sum + e.feedback.overallScore, 0);
    const totalPotentialIssues = entries.reduce((sum, e) => sum + e.feedback.potentialIssues.length, 0);
    const totalPhonemeErrors = entries.reduce((sum, e) => sum + e.errors.length, 0);

    return {
      date: new Date(dateStr),
      averageScore: totalScore / count,
      averagePotentialIssues: totalPotentialIssues / count,
      averagePhonemeErrors: totalPhonemeErrors / count,
    };
  });

  // Sort by date ascending
  return dailyStats.sort((a, b) => a.date.getTime() - b.date.getTime());
}
