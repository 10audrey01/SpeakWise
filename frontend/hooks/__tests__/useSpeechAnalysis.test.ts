import { AudioFileObject } from '@/services/analysisService';
import { act, renderHook } from '@testing-library/react-native';
import useSpeechAnalysis from '../useSpeechAnalysis';

// --- Firebase mocks ---
import { auth } from '@/config/firebaseConfig';
import {
  AnalysisCompletedResponse,
  AnalysisError,
  AnalysisJobStatusResponse,
  AnalysisResultData,
  GraphemeAlignment,
} from '@/types/AnalysisResultData';
import { onAuthStateChanged } from 'firebase/auth';

// Mock console.error to avoid error logs in tests
jest.spyOn(console, 'error').mockImplementation(() => {});

// Mock the analysis service
jest.mock('@/services/analysisService');

const mockSubmitAnalysis = require('@/services/analysisService').submitAnalysis;
const mockGetAnalysisResult = require('@/services/analysisService').getAnalysisResult;

jest.mock('firebase/auth', () => ({
  onAuthStateChanged: jest.fn(),
  signOut: jest.fn(),
}));

jest.mock('@/config/firebaseConfig', () => ({
  auth: {
    currentUser: null,
  },
}));

jest.mock('firebase/firestore', () => ({
  addDoc: jest.fn(),
  collection: jest.fn(),
  doc: jest.fn(),
  serverTimestamp: jest.fn(),
}));

// --- Mock Data ---
const mockAnalysisResult: AnalysisResultData = {
  isCorrect: false,
  overallScore: 75,
  potentialIssues: ['Slow rate', 'Imprecise consonants'],
  words: [
    {
      word: 'She',
      isCorrect: false,
      startCharIndex: 0,
      endCharIndex: 2,
      phonemes: [
        { phoneme: 'sh', isCorrect: false, given: 's', startCharIndex: 0, endCharIndex: 1 },
        { phoneme: 'iː', isCorrect: true, given: 'iː', startCharIndex: 1, endCharIndex: 2 },
      ],
    },
  ],
};

const mockJobStatusResponse: AnalysisJobStatusResponse = {
  analysisId: 'test-id-123',
  status: 'processing',
  message: 'Analysis in progress',
};

const mockCompletedResponse: AnalysisCompletedResponse = {
  analysisId: 'test-id-123',
  status: 'completed',
  referenceText: 'She sells seashells by the seashore.',
  result: mockAnalysisResult,
  graphemeAlignment: [] as GraphemeAlignment[],
  errors: [
    {
      type: 'phoneme_mispronunciation',
      wordIndex: 0,
      phonemeIndex: 0,
      expected: 'sh',
      observed: 's',
      charRange: [0, 1],
    } as AnalysisError,
  ],
};

const mockAudioFile: AudioFileObject = {
  uri: 'file://mock/path/audio.wav',
  name: 'mock-audio.wav',
  type: 'audio/wav',
};
const referenceText = 'She sells seashells by the seashore.';

// Mock timers
jest.useFakeTimers();

describe('custom useSpeechAnalysis hook (with Firebase users)', () => {
  const mockOnAuthStateChanged = onAuthStateChanged as jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();
    jest.clearAllTimers();
  });

  it('does not allow analysis when user is not logged in', async () => {
    mockOnAuthStateChanged.mockImplementation((auth, callback) => {
      callback(null);
      return jest.fn();
    });
    (auth as any).currentUser = null;

    const { result } = renderHook(() => useSpeechAnalysis());

    let analysisResult: AnalysisResultData | null = null;

    await act(async () => {
      const completedResponse = await result.current.analyseSpeech(referenceText, mockAudioFile);
      analysisResult = completedResponse?.result || null;
    });

    expect(analysisResult).toBe(null);
    expect(result.current.error).toBe('You must be logged in to analyse speech.');
  });

  it('Successfully submits for analysis when user is logged in', async () => {
    const mockUser = { uid: 'user123', email: 'test@example.com' };
    mockOnAuthStateChanged.mockImplementation((auth, callback) => {
      callback(mockUser);
      return jest.fn();
    });
    (auth as any).currentUser = mockUser;

    mockSubmitAnalysis.mockResolvedValueOnce(mockJobStatusResponse);
    mockGetAnalysisResult.mockResolvedValueOnce(mockCompletedResponse);

    const { result } = renderHook(() => useSpeechAnalysis());

    let analysisResult: AnalysisResultData | null = null;
    await act(async () => {
      const completedResponse = await result.current.analyseSpeech(referenceText, mockAudioFile);
      analysisResult = completedResponse?.result || null;
    });

    expect(mockSubmitAnalysis).toHaveBeenCalledWith(referenceText, mockAudioFile);
    expect(mockGetAnalysisResult).toHaveBeenCalledWith('test-id-123');
    expect(analysisResult).toEqual(mockAnalysisResult);
    expect(result.current.error).toBe(null);
  });

  it('Handles submission failure when logged in', async () => {
    const mockUser = { uid: 'user123' };
    mockOnAuthStateChanged.mockImplementation((auth, callback) => {
      callback(mockUser);
      return jest.fn();
    });
    (auth as any).currentUser = mockUser;

    mockSubmitAnalysis.mockRejectedValueOnce(new Error('Network error'));

    const { result } = renderHook(() => useSpeechAnalysis());

    let analysisResult: AnalysisResultData | null = null;
    await act(async () => {
      const completedResponse = await result.current.analyseSpeech(referenceText, mockAudioFile);
      analysisResult = completedResponse?.result || null;
    });

    expect(mockSubmitAnalysis).toHaveBeenCalledWith(referenceText, mockAudioFile);
    expect(analysisResult).toBe(null);
    expect(result.current.error).toBe('Failed to analyse speech.');
  });

  it('Polls until completion (5 times)', async () => {
    const mockUser = { uid: 'user123' };
    mockOnAuthStateChanged.mockImplementation((auth, callback) => {
      callback(mockUser);
      return jest.fn();
    });
    (auth as any).currentUser = mockUser;

    mockSubmitAnalysis.mockResolvedValueOnce(mockJobStatusResponse);

    // Mock polling - first 4 calls return processing, 5th returns completed
    mockGetAnalysisResult
      .mockResolvedValueOnce(mockJobStatusResponse)
      .mockResolvedValueOnce(mockJobStatusResponse)
      .mockResolvedValueOnce(mockJobStatusResponse)
      .mockResolvedValueOnce(mockJobStatusResponse)
      .mockResolvedValueOnce(mockCompletedResponse);

    const { result } = renderHook(() => useSpeechAnalysis());

    let analysisResult: AnalysisResultData | null = null;
    await act(async () => {
      const promise = result.current.analyseSpeech(referenceText, mockAudioFile);

      // Fast-forward through the polling intervals
      for (let i = 0; i < 4; i++) {
        await jest.advanceTimersByTimeAsync(1000);
      }
      const completedResponse = await promise;
      analysisResult = completedResponse?.result || null;
    });

    expect(mockGetAnalysisResult).toHaveBeenCalledTimes(5);
    expect(analysisResult).toEqual(mockAnalysisResult);
  });

  it('Times out after max polling attempts', async () => {
    const mockUser = { uid: 'user123' };
    mockOnAuthStateChanged.mockImplementation((auth, callback) => {
      callback(mockUser);
      return jest.fn();
    });
    (auth as any).currentUser = mockUser;

    mockSubmitAnalysis.mockResolvedValueOnce(mockJobStatusResponse);

    // Always return processing status (never completes)
    mockGetAnalysisResult.mockResolvedValue(mockJobStatusResponse);

    const { result } = renderHook(() => useSpeechAnalysis());

    let analysisResult: AnalysisResultData | null = null;
    await act(async () => {
      const promise = result.current.analyseSpeech(referenceText, mockAudioFile);

      // Fast-forward through all 30 polling attempts (30 seconds)
      await jest.advanceTimersByTimeAsync(30000);
      const completedResponse = await promise;
      analysisResult = completedResponse?.result || null;
    });

    expect(mockGetAnalysisResult).toHaveBeenCalledTimes(30); // MAX_POLL_ATTEMPTS
    expect(analysisResult).toBe(null);
    expect(result.current.error).toBe('Failed to analyse speech.');
  });
});
