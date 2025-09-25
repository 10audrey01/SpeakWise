import { calculateDailyFeedbackStats } from '../AnalyticsUtils';
import { FeedbackResultEntry } from '@/types/feedbackHistoryData';
import { AnalysisResultData, PhonemeError } from '@/types/AnalysisResultData';

describe('calculateDailyFeedbackStats', () => {
  const createPhonemeError = (intended: string, given: string, position: number): PhonemeError => ({
    intended,
    given,
    position,
  });

  const createEntry = (
    date: string,
    overallScore: number,
    potentialIssues: string[] = [],
    phonemeErrors: PhonemeError[] = [],
    analysisId = 'id1',
  ): FeedbackResultEntry => ({
    analysisId,
    createdAt: new Date(date),
    result: {
      isCorrect: true,
      referenceText: 'ref',
      overallScore,
      potentialIssues,
      phonemeErrors,
    } as AnalysisResultData,
  });

  it('returns [] for null, undefined, or empty input', () => {
    expect(calculateDailyFeedbackStats(null as any)).toEqual([]);
    expect(calculateDailyFeedbackStats(undefined as any)).toEqual([]);
    expect(calculateDailyFeedbackStats([])).toEqual([]);
  });

  it('calculates stats for a single entry', () => {
    const data = [createEntry('2025-09-20T10:00:00Z', 80, ['a'], [createPhonemeError('æ', 'ə', 1)])];
    const result = calculateDailyFeedbackStats(data);
    expect(result).toEqual([
      {
        date: new Date('2025-09-20'),
        averageScore: 80,
        averagePotentialIssues: 1,
        averagePhonemeErrors: 1,
      },
    ]);
  });

  it('averages multiple entries on the same day', () => {
    const data = [
      createEntry('2025-09-20T08:00:00Z', 70, ['a']),
      createEntry('2025-09-20T12:00:00Z', 90, ['a', 'b'], [createPhonemeError('æ', 'ə', 1)]),
    ];
    const result = calculateDailyFeedbackStats(data);
    expect(result).toEqual([
      {
        date: new Date('2025-09-20'),
        averageScore: 80,
        averagePotentialIssues: 1.5,
        averagePhonemeErrors: 0.5,
      },
    ]);
  });

  it('handles multiple days and sorts by date', () => {
    const data = [
      createEntry('2025-09-21T10:00:00Z', 100),
      createEntry('2025-09-20T10:00:00Z', 80, ['a'], [createPhonemeError('æ', 'ə', 1)]),
      createEntry('2025-09-21T12:00:00Z', 90, ['b']),
    ];
    const result = calculateDailyFeedbackStats(data);
    expect(result.length).toBe(2);
    expect(result[0].date).toEqual(new Date('2025-09-20'));
    expect(result[1].date).toEqual(new Date('2025-09-21'));
    expect(result[0].averageScore).toBe(80);
    expect(result[1].averageScore).toBe(95);
    expect(result[1].averagePotentialIssues).toBe(0.5);
  });

  it('handles edge case with score of 0', () => {
    const data = [createEntry('2025-09-20T10:00:00Z', 0, ['Major'], [createPhonemeError('æ', 'ə', 1)])];
    const result = calculateDailyFeedbackStats(data);
    expect(result[0].averageScore).toBe(0);
    expect(result[0].averagePotentialIssues).toBe(1);
    expect(result[0].averagePhonemeErrors).toBe(1);
  });

  it('handles edge case with perfect score', () => {
    const data = [createEntry('2025-09-20T10:00:00Z', 100), createEntry('2025-09-20T11:00:00Z', 100)];
    const result = calculateDailyFeedbackStats(data);
    expect(result[0].averageScore).toBe(100);
  });
});
