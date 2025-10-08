import React from 'react';
import { render, fireEvent, within } from '@testing-library/react-native';
import AnalysisResultView from '../AnalysisResultView';
import { AnalysisCompletedResponse } from '@/types/AnalysisResultData';

export const mockAnalysisResult: AnalysisCompletedResponse = {
  analysisId: '3e9aa2f3-e3c1-4749-bd1e-91f30f40b70e',
  status: 'completed',
  referenceText: 'She sells seashells by the seashore',
  result: {
    isCorrect: false,
    overallScore: 85,
    potentialIssues: ['Imprecise consonants', 'Slow rate'],
    words: [
      {
        word: 'She',
        isCorrect: true,
        startCharIndex: 0,
        endCharIndex: 2,
        phonemes: [
          { phoneme: 'sh', isCorrect: true, given: 'sh', startCharIndex: 0, endCharIndex: 1 },
          { phoneme: 'ē', isCorrect: true, given: 'ē', startCharIndex: 2, endCharIndex: 2 },
        ],
      },
      {
        word: 'sells',
        isCorrect: true,
        startCharIndex: 4,
        endCharIndex: 8,
        phonemes: [
          { phoneme: 's', isCorrect: true, given: 's', startCharIndex: 4, endCharIndex: 4 },
          { phoneme: 'e', isCorrect: true, given: 'e', startCharIndex: 5, endCharIndex: 5 },
          { phoneme: 'l', isCorrect: true, given: 'l', startCharIndex: 6, endCharIndex: 7 },
          { phoneme: 'z', isCorrect: true, given: 'z', startCharIndex: 8, endCharIndex: 8 },
        ],
      },
      {
        word: 'seashells',
        isCorrect: false,
        startCharIndex: 10,
        endCharIndex: 18,
        phonemes: [
          { phoneme: 's', isCorrect: false, given: 'sh', startCharIndex: 10, endCharIndex: 10 },
          { phoneme: 'ē', isCorrect: true, given: 'ē', startCharIndex: 11, endCharIndex: 12 },
          { phoneme: 'sh', isCorrect: true, given: 'sh', startCharIndex: 13, endCharIndex: 14 },
          { phoneme: 'e', isCorrect: true, given: 'e', startCharIndex: 15, endCharIndex: 15 },
          { phoneme: 'l', isCorrect: true, given: 'l', startCharIndex: 16, endCharIndex: 17 },
          { phoneme: 'z', isCorrect: true, given: 'z', startCharIndex: 18, endCharIndex: 18 },
        ],
      },
      {
        word: 'by',
        isCorrect: true,
        startCharIndex: 20,
        endCharIndex: 21,
        phonemes: [
          { phoneme: 'b', isCorrect: true, given: 'b', startCharIndex: 20, endCharIndex: 20 },
          { phoneme: 'ī', isCorrect: true, given: 'ī', startCharIndex: 21, endCharIndex: 21 },
        ],
      },
      {
        word: 'the',
        isCorrect: true,
        startCharIndex: 23,
        endCharIndex: 25,
        phonemes: [
          { phoneme: 'th_v', isCorrect: true, given: 'th_v', startCharIndex: 23, endCharIndex: 24 },
          { phoneme: 'e', isCorrect: true, given: 'e', startCharIndex: 25, endCharIndex: 25 },
        ],
      },
      {
        word: 'seashore',
        isCorrect: true,
        startCharIndex: 27,
        endCharIndex: 34,
        phonemes: [
          { phoneme: 's', isCorrect: true, given: 's', startCharIndex: 27, endCharIndex: 27 },
          { phoneme: 'ē', isCorrect: true, given: 'ē', startCharIndex: 28, endCharIndex: 29 },
          { phoneme: 'sh', isCorrect: true, given: 'sh', startCharIndex: 30, endCharIndex: 31 },
          { phoneme: 'or', isCorrect: true, given: 'or', startCharIndex: 32, endCharIndex: 34 },
        ],
      },
    ],
  },
  graphemeAlignment: [
    { wordIndex: 0, phonemeIndex: 0, phoneme: 'sh', isCorrect: true, given: 'sh', charRange: [0, 1], graphemes: 'Sh' },
    { wordIndex: 0, phonemeIndex: 1, phoneme: 'ē', isCorrect: true, given: 'ē', charRange: [2, 2], graphemes: 'e' },
    { wordIndex: 1, phonemeIndex: 0, phoneme: 's', isCorrect: true, given: 's', charRange: [4, 4], graphemes: 's' },
    { wordIndex: 1, phonemeIndex: 1, phoneme: 'e', isCorrect: true, given: 'e', charRange: [5, 5], graphemes: 'e' },
    { wordIndex: 1, phonemeIndex: 2, phoneme: 'l', isCorrect: true, given: 'l', charRange: [6, 7], graphemes: 'll' },
    { wordIndex: 1, phonemeIndex: 3, phoneme: 'z', isCorrect: true, given: 'z', charRange: [8, 8], graphemes: 's' },
    { wordIndex: 2, phonemeIndex: 0, phoneme: 's', isCorrect: false, given: 'sh', charRange: [10, 10], graphemes: 's' },
    { wordIndex: 2, phonemeIndex: 1, phoneme: 'ē', isCorrect: true, given: 'ē', charRange: [11, 12], graphemes: 'ea' },
    {
      wordIndex: 2,
      phonemeIndex: 2,
      phoneme: 'sh',
      isCorrect: true,
      given: 'sh',
      charRange: [13, 14],
      graphemes: 'sh',
    },
    { wordIndex: 2, phonemeIndex: 3, phoneme: 'e', isCorrect: true, given: 'e', charRange: [15, 15], graphemes: 'e' },
    { wordIndex: 2, phonemeIndex: 4, phoneme: 'l', isCorrect: true, given: 'l', charRange: [16, 17], graphemes: 'll' },
    { wordIndex: 2, phonemeIndex: 5, phoneme: 'z', isCorrect: true, given: 'z', charRange: [18, 18], graphemes: 's' },
    { wordIndex: 3, phonemeIndex: 0, phoneme: 'b', isCorrect: true, given: 'b', charRange: [20, 20], graphemes: 'b' },
    { wordIndex: 3, phonemeIndex: 1, phoneme: 'ī', isCorrect: true, given: 'ī', charRange: [21, 21], graphemes: 'y' },
    {
      wordIndex: 4,
      phonemeIndex: 0,
      phoneme: 'th_v',
      isCorrect: true,
      given: 'th_v',
      charRange: [23, 24],
      graphemes: 'th',
    },
    { wordIndex: 4, phonemeIndex: 1, phoneme: 'e', isCorrect: true, given: 'e', charRange: [25, 25], graphemes: 'e' },
    { wordIndex: 5, phonemeIndex: 0, phoneme: 's', isCorrect: true, given: 's', charRange: [27, 27], graphemes: 's' },
    { wordIndex: 5, phonemeIndex: 1, phoneme: 'ē', isCorrect: true, given: 'ē', charRange: [28, 29], graphemes: 'ea' },
    {
      wordIndex: 5,
      phonemeIndex: 2,
      phoneme: 'sh',
      isCorrect: true,
      given: 'sh',
      charRange: [30, 31],
      graphemes: 'sh',
    },
    {
      wordIndex: 5,
      phonemeIndex: 3,
      phoneme: 'or',
      isCorrect: true,
      given: 'or',
      charRange: [32, 34],
      graphemes: 'ore',
    },
  ],
  errors: [
    {
      type: 'phoneme_mispronunciation',
      wordIndex: 2,
      phonemeIndex: 0,
      expected: 's',
      observed: 'sh',
      charRange: [10, 10],
    },
  ],
};

export const mockAnalysisNoErrorsResult: AnalysisCompletedResponse = {
  analysisId: 'c0a55b81-58b5-4a1f-8ed0-eb6349f51031',
  status: 'completed',
  referenceText: 'She sells seashells by the seashore',
  result: {
    isCorrect: true,
    overallScore: 100,
    potentialIssues: [],
    words: [
      {
        word: 'She',
        isCorrect: true,
        startCharIndex: 0,
        endCharIndex: 2,
        phonemes: [
          { phoneme: 'sh', isCorrect: true, given: 'sh', startCharIndex: 0, endCharIndex: 1 },
          { phoneme: 'ē', isCorrect: true, given: 'ē', startCharIndex: 2, endCharIndex: 2 },
        ],
      },
      {
        word: 'sells',
        isCorrect: true,
        startCharIndex: 4,
        endCharIndex: 8,
        phonemes: [
          { phoneme: 's', isCorrect: true, given: 's', startCharIndex: 4, endCharIndex: 4 },
          { phoneme: 'e', isCorrect: true, given: 'e', startCharIndex: 5, endCharIndex: 5 },
          { phoneme: 'l', isCorrect: true, given: 'l', startCharIndex: 6, endCharIndex: 7 },
          { phoneme: 'z', isCorrect: true, given: 'z', startCharIndex: 8, endCharIndex: 8 },
        ],
      },
      {
        word: 'seashells',
        isCorrect: true,
        startCharIndex: 10,
        endCharIndex: 18,
        phonemes: [
          { phoneme: 's', isCorrect: true, given: 's', startCharIndex: 10, endCharIndex: 10 },
          { phoneme: 'ē', isCorrect: true, given: 'ē', startCharIndex: 11, endCharIndex: 12 },
          { phoneme: 'sh', isCorrect: true, given: 'sh', startCharIndex: 13, endCharIndex: 14 },
          { phoneme: 'e', isCorrect: true, given: 'e', startCharIndex: 15, endCharIndex: 15 },
          { phoneme: 'l', isCorrect: true, given: 'l', startCharIndex: 16, endCharIndex: 17 },
          { phoneme: 'z', isCorrect: true, given: 'z', startCharIndex: 18, endCharIndex: 18 },
        ],
      },
      {
        word: 'by',
        isCorrect: true,
        startCharIndex: 20,
        endCharIndex: 21,
        phonemes: [
          { phoneme: 'b', isCorrect: true, given: 'b', startCharIndex: 20, endCharIndex: 20 },
          { phoneme: 'ī', isCorrect: true, given: 'ī', startCharIndex: 21, endCharIndex: 21 },
        ],
      },
      {
        word: 'the',
        isCorrect: true,
        startCharIndex: 23,
        endCharIndex: 25,
        phonemes: [
          { phoneme: 'th_v', isCorrect: true, given: 'th_v', startCharIndex: 23, endCharIndex: 24 },
          { phoneme: 'e', isCorrect: true, given: 'e', startCharIndex: 25, endCharIndex: 25 },
        ],
      },
      {
        word: 'seashore',
        isCorrect: true,
        startCharIndex: 27,
        endCharIndex: 34,
        phonemes: [
          { phoneme: 's', isCorrect: true, given: 's', startCharIndex: 27, endCharIndex: 27 },
          { phoneme: 'ē', isCorrect: true, given: 'ē', startCharIndex: 28, endCharIndex: 29 },
          { phoneme: 'sh', isCorrect: true, given: 'sh', startCharIndex: 30, endCharIndex: 31 },
          { phoneme: 'or', isCorrect: true, given: 'or', startCharIndex: 32, endCharIndex: 34 },
        ],
      },
    ],
  },
  graphemeAlignment: [
    { wordIndex: 0, phonemeIndex: 0, phoneme: 'sh', isCorrect: true, given: 'sh', charRange: [0, 1], graphemes: 'Sh' },
    { wordIndex: 0, phonemeIndex: 1, phoneme: 'ē', isCorrect: true, given: 'ē', charRange: [2, 2], graphemes: 'e' },
    { wordIndex: 1, phonemeIndex: 0, phoneme: 's', isCorrect: true, given: 's', charRange: [4, 4], graphemes: 's' },
    { wordIndex: 1, phonemeIndex: 1, phoneme: 'e', isCorrect: true, given: 'e', charRange: [5, 5], graphemes: 'e' },
    { wordIndex: 1, phonemeIndex: 2, phoneme: 'l', isCorrect: true, given: 'l', charRange: [6, 7], graphemes: 'll' },
    { wordIndex: 1, phonemeIndex: 3, phoneme: 'z', isCorrect: true, given: 'z', charRange: [8, 8], graphemes: 's' },
    { wordIndex: 2, phonemeIndex: 0, phoneme: 's', isCorrect: true, given: 's', charRange: [10, 10], graphemes: 's' },
    { wordIndex: 2, phonemeIndex: 1, phoneme: 'ē', isCorrect: true, given: 'ē', charRange: [11, 12], graphemes: 'ea' },
    {
      wordIndex: 2,
      phonemeIndex: 2,
      phoneme: 'sh',
      isCorrect: true,
      given: 'sh',
      charRange: [13, 14],
      graphemes: 'sh',
    },
    { wordIndex: 2, phonemeIndex: 3, phoneme: 'e', isCorrect: true, given: 'e', charRange: [15, 15], graphemes: 'e' },
    { wordIndex: 2, phonemeIndex: 4, phoneme: 'l', isCorrect: true, given: 'l', charRange: [16, 17], graphemes: 'll' },
    { wordIndex: 2, phonemeIndex: 5, phoneme: 'z', isCorrect: true, given: 'z', charRange: [18, 18], graphemes: 's' },
    { wordIndex: 3, phonemeIndex: 0, phoneme: 'b', isCorrect: true, given: 'b', charRange: [20, 20], graphemes: 'b' },
    { wordIndex: 3, phonemeIndex: 1, phoneme: 'ī', isCorrect: true, given: 'ī', charRange: [21, 21], graphemes: 'y' },
    {
      wordIndex: 4,
      phonemeIndex: 0,
      phoneme: 'th_v',
      isCorrect: true,
      given: 'th_v',
      charRange: [23, 24],
      graphemes: 'th',
    },
    { wordIndex: 4, phonemeIndex: 1, phoneme: 'e', isCorrect: true, given: 'e', charRange: [25, 25], graphemes: 'e' },
    { wordIndex: 5, phonemeIndex: 0, phoneme: 's', isCorrect: true, given: 's', charRange: [27, 27], graphemes: 's' },
    { wordIndex: 5, phonemeIndex: 1, phoneme: 'ē', isCorrect: true, given: 'ē', charRange: [28, 29], graphemes: 'ea' },
    {
      wordIndex: 5,
      phonemeIndex: 2,
      phoneme: 'sh',
      isCorrect: true,
      given: 'sh',
      charRange: [30, 31],
      graphemes: 'sh',
    },
    {
      wordIndex: 5,
      phonemeIndex: 3,
      phoneme: 'or',
      isCorrect: true,
      given: 'or',
      charRange: [32, 34],
      graphemes: 'ore',
    },
  ],
  errors: [],
};

// --- Expo Audio mock ---
jest.mock('expo-audio', () => {
  let mockIsRecording = false;
  return {
    __esModule: true,
    useAudioPlayer: jest.fn(() => ({
      play: jest.fn(),
      pause: jest.fn(),
      stop: jest.fn(),
      seekTo: jest.fn(),
      replace: jest.fn(),
      status: { isLoaded: false },
    })),
    useAudioRecorder: jest.fn(() => ({
      prepareToRecordAsync: jest.fn(),
      record: jest.fn(),
      stop: jest.fn(),
      uri: 'file:///mock.wav',
    })),
    useAudioRecorderState: jest.fn(() => ({
      isRecording: mockIsRecording,
      isPrepared: true,
      isRecordingAvailable: true,
      recordingDuration: 1000,
    })),
    __setIsRecording: (val: boolean) => {
      mockIsRecording = val;
    },
    AudioModule: { requestRecordingPermissionsAsync: jest.fn(() => Promise.resolve({ granted: true })) },
    setAudioModeAsync: jest.fn(),
    RecordingPresets: { HIGH_QUALITY: {} },
  };
});

describe('AnalysisResultView', () => {
  it('shows success message when isCorrect is true', () => {
    const { getByText } = render(
      <AnalysisResultView speechResult={mockAnalysisNoErrorsResult} progressValue={100} onNext={jest.fn()} />,
    );
    expect(getByText('Well Done!')).toBeTruthy();
    expect(getByText('You pronounced that perfectly.')).toBeTruthy();
  });

  it('calls onNext when CTA is pressed', () => {
    const onNext = jest.fn();
    const { getByText } = render(
      <AnalysisResultView speechResult={mockAnalysisResult} progressValue={100} onNext={onNext} />,
    );
    fireEvent.press(getByText(/Next Prompt|Finish Practising/));
    expect(onNext).toHaveBeenCalled();
  });

  it('shows feedback with issues and phoneme errors', async () => {
    const { queryByTestId, findByTestId } = render(
      <AnalysisResultView speechResult={mockAnalysisResult} progressValue={100} onNext={jest.fn()} />,
    );

    const issuesCard = await findByTestId('potential-issues-card');
    const phonemeErrorsCard = await findByTestId('phoneme-errors-card');
    const { getByText: getWithinIssues } = within(issuesCard);

    expect(queryByTestId('potential-issues-card')).toBeTruthy();
    expect(queryByTestId('phoneme-errors-card')).toBeTruthy();
    expect(getWithinIssues('• Slow rate')).toBeTruthy();
    expect(getWithinIssues('• Imprecise consonants')).toBeTruthy();
  });
});
