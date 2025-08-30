import { renderHook, act } from '@testing-library/react-native';
import useSpeechAnalysis from '../useSpeechAnalysis';
import { AnalysisResultData, AnalysisJobStatusResponse, AnalysisCompletedResponse } from '@/types/AnalysisResultData';

// Mock the analysis service
jest.mock('@/services/analysisService');

const mockSubmitAnalysis = require('@/services/analysisService').submitAnalysis;
const mockGetAnalysisResult = require('@/services/analysisService').getAnalysisResult;

// Mock data
const mockAnalysisResult: AnalysisResultData = {
  isCorrect: false,
  referenceText: 'She sells seashells by the seashore.',
  overallScore: 75,
  potentialIssues: ['Slow rate', 'Imprecise consonants'],
  phonemeErrors: [
    {
      intended: 'sh',
      given: 's',
      position: 5,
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
};

const mockAudioFile = new File(['dummy content'], 'speech.wav', { type: 'audio/wav' });
const referenceText = 'She sells seashells by the seashore.';

// Mock setTimeout to avoid real delays in tests
jest.useFakeTimers();

describe('custom useSpeechAnalysis hook', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.clearAllTimers();
  });

  it('Successfully submits for analysis', async () => {
    // Mock successful submission and completion
    mockSubmitAnalysis.mockResolvedValueOnce(mockJobStatusResponse);
    mockGetAnalysisResult.mockResolvedValueOnce(mockCompletedResponse);

    const { result } = renderHook(() => useSpeechAnalysis());

    expect(result.current.isLoading).toBe(false);
    expect(result.current.error).toBe(null);

    let analysisResult: AnalysisResultData | null = null;

    await act(async () => {
      analysisResult = await result.current.analyseSpeech(referenceText, mockAudioFile);
    });

    expect(mockSubmitAnalysis).toHaveBeenCalledWith(referenceText, mockAudioFile);
    expect(mockGetAnalysisResult).toHaveBeenCalledWith('test-id-123');
    expect(analysisResult).toEqual(mockAnalysisResult);
    expect(result.current.isLoading).toBe(false);
    expect(result.current.error).toBe(null);
  });

  it('Handles speech analysis submission failure', async () => {
    // Mock submission failure
    mockSubmitAnalysis.mockRejectedValueOnce(new Error('Network error'));

    const { result } = renderHook(() => useSpeechAnalysis());

    let analysisResult: AnalysisResultData | null = null;

    await act(async () => {
      analysisResult = await result.current.analyseSpeech(referenceText, mockAudioFile);
    });

    expect(mockSubmitAnalysis).toHaveBeenCalledWith(referenceText, mockAudioFile);
    expect(analysisResult).toBe(null);
    expect(result.current.isLoading).toBe(false);
    expect(result.current.error).toBe('Failed to analyse speech.');
  });

  it('Successfully polls five times and retrieves completed analysis result', async () => {
    // Mock successful submission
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
      
      analysisResult = await promise;
    });

    expect(mockSubmitAnalysis).toHaveBeenCalledWith(referenceText, mockAudioFile);
    expect(mockGetAnalysisResult).toHaveBeenCalledTimes(5);
    expect(mockGetAnalysisResult).toHaveBeenCalledWith('test-id-123');
    expect(analysisResult).toEqual(mockAnalysisResult);
    expect(result.current.isLoading).toBe(false);
    expect(result.current.error).toBe(null);
  });

  it('Handles analysis polling timeout', async () => {
    // Mock successful submission
    mockSubmitAnalysis.mockResolvedValueOnce(mockJobStatusResponse);
    
    // Always return processing status (never completes)
    mockGetAnalysisResult.mockResolvedValue(mockJobStatusResponse);

    const { result } = renderHook(() => useSpeechAnalysis());

    let analysisResult: AnalysisResultData | null = null;

    await act(async () => {
      const promise = result.current.analyseSpeech(referenceText, mockAudioFile);
      
      // Fast-forward through all 30 polling attempts (30 seconds)
      await jest.advanceTimersByTimeAsync(30000);
      
      analysisResult = await promise;
    });

    expect(mockSubmitAnalysis).toHaveBeenCalledWith(referenceText, mockAudioFile);
    expect(mockGetAnalysisResult).toHaveBeenCalledTimes(30); // MAX_POLL_ATTEMPTS
    expect(analysisResult).toBe(null);
    expect(result.current.isLoading).toBe(false);
    expect(result.current.error).toBe('Failed to analyse speech.');
  });
});
