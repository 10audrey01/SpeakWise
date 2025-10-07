import { AnalysisError } from '@/types/AnalysisResultData';
import { FeedbackResultEntry } from '@/types/feedbackHistoryData';
import { calculateDailyFeedbackStats } from '../AnalyticsUtils';

describe('calculateDailyFeedbackStats', () => {
  const createError = (
    type: string,
    expected: string,
    observed: string,
    wordIndex = 0,
    phonemeIndex = 0,
    charRange: [number, number] = [0, 1],
  ): AnalysisError => ({
    type,
    wordIndex,
    phonemeIndex,
    expected,
    observed,
    charRange,
  });

  const createEntry = (
    date: string | null,
    overallScore: number,
    potentialIssues: string[] = [],
    errors: AnalysisError[] = [],
    analysisId = 'id1',
  ): FeedbackResultEntry => ({
    analysisId,
    status: 'completed',
    createdAt: date ? new Date(date) : undefined,
    feedback: {
      isCorrect: true,
      overallScore,
      potentialIssues,
      words: [],
    },
    referenceText: 'ref',
    graphemeAlignment: [],
    errors,
  });

  it('returns [] for null, undefined, or empty input', () => {
    expect(calculateDailyFeedbackStats(null as any)).toEqual([]);
    expect(calculateDailyFeedbackStats(undefined as any)).toEqual([]);
    expect(calculateDailyFeedbackStats([])).toEqual([]);
  });

  it('calculates stats for a single entry', () => {
    const data = [createEntry('2025-09-20T10:00:00Z', 80, ['a'], [createError('phoneme_mispronunciation', 'æ', 'ə')])];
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
      createEntry('2025-09-20T12:00:00Z', 90, ['a', 'b'], [createError('phoneme_mispronunciation', 'æ', 'ə')]),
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
      createEntry('2025-09-20T10:00:00Z', 80, ['a'], [createError('phoneme_mispronunciation', 'æ', 'ə')]),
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
    const data = [
      createEntry('2025-09-20T10:00:00Z', 0, ['Major'], [createError('phoneme_mispronunciation', 'æ', 'ə')]),
    ];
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

  it('handles entry with missing createdAt', () => {
    const data = [createEntry(null, 50, ['x'], [createError('phoneme_mispronunciation', 'p', 'b')])];
    const result = calculateDailyFeedbackStats(data);
    expect(result[0].date.toString()).toBe('Invalid Date');
    expect(result[0].averageScore).toBe(50);
    expect(result[0].averagePotentialIssues).toBe(1);
    expect(result[0].averagePhonemeErrors).toBe(1);
  });
});
