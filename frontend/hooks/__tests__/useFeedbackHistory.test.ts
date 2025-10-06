import { useAuth } from '@/contexts/AuthContext';
import { getFeedbackHistory } from '@/services/feedbackHistoryService';
import { FeedbackResultEntry } from '@/types/feedbackHistoryData';
import { renderHook, waitFor } from '@testing-library/react-native';
import useFeedbackHistory from '../useFeedbackHistory';

// Mock dependencies
jest.mock('@/contexts/AuthContext', () => ({
  useAuth: jest.fn(),
}));

jest.mock('@/services/feedbackHistoryService', () => ({
  getFeedbackHistory: jest.fn(),
}));

const mockUseAuth = useAuth as jest.MockedFunction<typeof useAuth>;
const mockGetFeedbackHistory = getFeedbackHistory as jest.MockedFunction<typeof getFeedbackHistory>;

// Mock console.error to avoid error logs in tests
const mockConsoleError = jest.spyOn(console, 'error').mockImplementation(() => {});

describe('useFeedbackHistory', () => {
  const mockUser = {
    uid: 'test-user-id',
    email: 'test@example.com',
  } as any;

  const mockFeedbackData: FeedbackResultEntry[] = [
    {
      analysisId: 'analysis-1',
      status: 'completed',
      createdAt: new Date('2025-09-20'),
      referenceText: 'Hello world',
      feedback: {
        isCorrect: false,
        overallScore: 85,
        potentialIssues: ['Issue 1'],
        words: [],
      },
      graphemeAlignment: [],
      errors: [],
    },
    {
      analysisId: 'analysis-2',
      createdAt: new Date('2025-09-21'),
      status: 'completed',
      referenceText: 'Good morning',
      feedback: {
        isCorrect: true,
        overallScore: 90,
        potentialIssues: [],
        words: [
          {
            word: 'Good',
            isCorrect: true,
            startCharIndex: 0,
            endCharIndex: 3,
            phonemes: [],
          },
          {
            word: 'morning',
            isCorrect: false,
            startCharIndex: 5,
            endCharIndex: 11,
            phonemes: [
              {
                phoneme: 'æ',
                isCorrect: false,
                given: 'ə',
                startCharIndex: 5,
                endCharIndex: 6,
              },
            ],
          },
        ],
      },
      graphemeAlignment: [],
      errors: [
        {
          type: 'phoneme_mispronunciation',
          wordIndex: 1,
          phonemeIndex: 0,
          expected: 'æ',
          observed: 'ə',
          charRange: [5, 6],
        },
      ],
    },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    mockConsoleError.mockClear();
    mockUseAuth.mockReturnValue({
      user: mockUser,
      isLoading: false,
    });
  });

  afterAll(() => {
    mockConsoleError.mockRestore();
  });

  it('should fetch feedback history successfully with default days', async () => {
    mockGetFeedbackHistory.mockResolvedValue(mockFeedbackData);

    const { result } = renderHook(() => useFeedbackHistory());

    // Initially loading should be true
    expect(result.current.loading).toBe(true);
    expect(result.current.feedbackData).toBe(null);
    expect(result.current.error).toBe(null);

    // Wait for the hook to finish loading
    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    // Verify the service was called with correct parameters
    expect(mockGetFeedbackHistory).toHaveBeenCalledWith('test-user-id', 28);
    expect(mockGetFeedbackHistory).toHaveBeenCalledTimes(1);

    // Verify the returned data
    expect(result.current.feedbackData).toEqual(mockFeedbackData);
    expect(result.current.error).toBe(null);
  });

  it('should fetch feedback history with custom days parameter', async () => {
    mockGetFeedbackHistory.mockResolvedValue(mockFeedbackData);

    const { result } = renderHook(() => useFeedbackHistory(14));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(mockGetFeedbackHistory).toHaveBeenCalledWith('test-user-id', 14);
    expect(result.current.feedbackData).toEqual(mockFeedbackData);
  });

  it('should handle errors', async () => {
    const errorMessage = 'Firestore error';
    mockGetFeedbackHistory.mockRejectedValue(new Error(errorMessage));

    const { result } = renderHook(() => useFeedbackHistory());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.feedbackData).toBe(null);
    expect(result.current.error).toBe('Failed to fetch feedback history');
    expect(mockConsoleError).toHaveBeenCalledWith('Error fetching feedback history:', new Error(errorMessage));
  });
});
