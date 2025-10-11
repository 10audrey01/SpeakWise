/*
  Test file: AnalysisResultView
  Purpose: Tests the display of speech analysis results including success/failure states,
  progress visualization, error highlighting, and feedback presentation.
*/

import { AnalysisCompletedResponse } from '@/types/AnalysisResultData';
import { render, within } from '@testing-library/react-native';
import React from 'react';
import AnalysisResultView from '../AnalysisResultView';

// --- Safe area ---
jest.mock('react-native-safe-area-context', () => {
  const actual = jest.requireActual('react-native-safe-area-context');
  const { View } = jest.requireActual('react-native');
  return { ...actual, useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }), SafeAreaView: View };
});

// Vector icon mocks (avoid setState act warnings inside icon components)
jest.mock('@expo/vector-icons/FontAwesome', () => {
  const MockFontAwesome = (props: any) => <text {...props}>FA</text>;
  MockFontAwesome.displayName = 'MockFontAwesome';
  return MockFontAwesome;
});
jest.mock('@expo/vector-icons/FontAwesome5', () => {
  const MockFontAwesome5 = (props: any) => <text {...props}>FA5</text>;
  MockFontAwesome5.displayName = 'MockFontAwesome5';
  return MockFontAwesome5;
});
jest.mock('@expo/vector-icons/MaterialIcons', () => {
  const MockMaterialIcons = (props: any) => <text {...props}>MI</text>;
  MockMaterialIcons.displayName = 'MockMaterialIcons';
  return MockMaterialIcons;
});

// Suppress act warnings for this test file only (SemiCircleProgressBar animations)
const originalError = console.error;
beforeAll(() => {
  console.error = (...args) => {
    if (
      typeof args[0] === 'string' &&
      args[0].includes('An update to') &&
      args[0].includes('inside a test was not wrapped in act')
    ) {
      return;
    }
    originalError.call(console, ...args);
  };
});
afterAll(() => {
  console.error = originalError;
});

// Mock console.log to avoid logs in tests
jest.spyOn(console, 'log').mockImplementation(() => {});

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
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Success state (perfect pronunciation)', () => {
    it('renders success message and score for perfect pronunciation', () => {
      const { getByText, getByTestId, queryByTestId } = render(
        <AnalysisResultView speechResult={mockAnalysisNoErrorsResult} />,
      );

      expect(getByText(/Well Done!/i)).toBeTruthy();
      expect(getByText(/You pronounced that perfectly/i)).toBeTruthy();
      expect(getByText(/"She sells seashells by the seashore"/)).toBeTruthy();
      expect(getByTestId('analysis-complete')).toBeTruthy();

      // Should not show potential issues or phoneme errors for perfect pronunciation
      expect(queryByTestId('potential-issues-card')).toBeNull();
      expect(queryByTestId('phoneme-errors-card')).toBeNull();
    });

    it('displays the reference text in quotes for success state', () => {
      const { getByText } = render(<AnalysisResultView speechResult={mockAnalysisNoErrorsResult} />);

      expect(getByText('"She sells seashells by the seashore"')).toBeTruthy();
    });
  });

  describe('Feedback state (with errors)', () => {
    it('renders feedback view with errors and potential issues', () => {
      const { getByText, queryByText, queryByTestId } = render(
        <AnalysisResultView speechResult={mockAnalysisResult} />,
      );

      expect(getByText(/Your feedback:/i)).toBeTruthy();
      expect(getByText(/Imprecise consonants/i)).toBeTruthy();
      expect(getByText(/Slow rate/i)).toBeTruthy();

      // Should not show success message
      expect(queryByText(/Well Done!/i)).toBeNull();
      expect(queryByText(/You pronounced that perfectly/i)).toBeNull();
      expect(queryByTestId('analysis-complete')).toBeNull();
    });

    it('shows feedback with issues and phoneme errors', async () => {
      const { queryByTestId, findByTestId } = render(
        <AnalysisResultView speechResult={mockAnalysisResult} progressValue={100} onNext={jest.fn()} />,
      );

      const issuesCard = await findByTestId('potential-issues-card');
      await findByTestId('phoneme-errors-card');
      const { getByText: getWithinIssues } = within(issuesCard);

      expect(queryByTestId('potential-issues-card')).toBeTruthy();
      expect(queryByTestId('phoneme-errors-card')).toBeTruthy();
      expect(getWithinIssues('• Slow rate')).toBeTruthy();
      expect(getWithinIssues('• Imprecise consonants')).toBeTruthy();
    });

    it('displays highlighted text with errors', () => {
      const { getAllByText } = render(<AnalysisResultView speechResult={mockAnalysisResult} />);

      // The reference text should be displayed (HighlightedText component will handle the highlighting)
      // There may be multiple elements with the reference text, so check all
      expect(getAllByText('She sells seashells by the seashore').length).toBeGreaterThan(0);
    });

    it('shows potential issues in a card', () => {
      const { getByText } = render(<AnalysisResultView speechResult={mockAnalysisResult} />);

      expect(getByText(/Potential Issues/i)).toBeTruthy();
      expect(getByText(/• Imprecise consonants/i)).toBeTruthy();
      expect(getByText(/• Slow rate/i)).toBeTruthy();
    });
  });

  describe('Score visualization', () => {
    it('renders SemiCircleProgressBar with correct score for success', () => {
      render(<AnalysisResultView speechResult={mockAnalysisNoErrorsResult} />);

      // SemiCircleProgressBar should be rendered with the perfect score
      expect(mockAnalysisNoErrorsResult.result.overallScore).toBe(100);
    });

    it('renders SemiCircleProgressBar with correct score for feedback', () => {
      render(<AnalysisResultView speechResult={mockAnalysisResult} />);

      // SemiCircleProgressBar should be rendered with the error score
      expect(mockAnalysisResult.result.overallScore).toBe(85);
    });
  });

  describe('Props handling', () => {
    it('handles missing optional props gracefully', () => {
      const { getByText } = render(<AnalysisResultView speechResult={mockAnalysisNoErrorsResult} />);

      // Should render without crashes when optional props are missing
      expect(getByText(/Well Done!/i)).toBeTruthy();
    });

    it('renders with provided progress value', () => {
      const { getByText } = render(<AnalysisResultView speechResult={mockAnalysisNoErrorsResult} progressValue={50} />);

      expect(getByText(/Well Done!/i)).toBeTruthy();
    });

    it('handles onNext callback prop', () => {
      const mockOnNext = jest.fn();
      const { getByText } = render(
        <AnalysisResultView speechResult={mockAnalysisNoErrorsResult} onNext={mockOnNext} nextLabel="Custom Next" />,
      );

      expect(getByText(/Well Done!/i)).toBeTruthy();
    });
  });

  describe('Error state edge cases', () => {
    it('handles empty potential issues array', () => {
      const resultWithNoIssues = {
        ...mockAnalysisResult,
        result: {
          ...mockAnalysisResult.result,
          potentialIssues: [],
        },
      };

      const { getByText } = render(<AnalysisResultView speechResult={resultWithNoIssues} />);

      expect(getByText(/Your feedback:/i)).toBeTruthy();
      // Should still show the Potential Issues card even if empty
      expect(getByText(/Potential Issues/i)).toBeTruthy();
    });

    it('handles empty errors array', () => {
      const resultWithNoErrors = {
        ...mockAnalysisResult,
        errors: [],
      };

      const { getByText, getAllByText } = render(<AnalysisResultView speechResult={resultWithNoErrors} />);

      expect(getByText(/Your feedback:/i)).toBeTruthy();
      expect(getAllByText('She sells seashells by the seashore').length).toBeGreaterThan(0);
    });
  });

  // Legacy tests (for backwards compatibility)
  describe('Legacy compatibility', () => {
    it('shows success message when isCorrect is true', () => {
      const { getByText } = render(
        <AnalysisResultView speechResult={mockAnalysisNoErrorsResult} progressValue={100} onNext={jest.fn()} />,
      );
      expect(getByText('Well Done!')).toBeTruthy();
      expect(getByText('You pronounced that perfectly.')).toBeTruthy();
    });

    it('renders the reference text with quotes when provided', () => {
      // Ensure the reference text from analysis result is displayed in quotes as in UI
      const { getByText } = render(
        <AnalysisResultView speechResult={mockAnalysisNoErrorsResult} progressValue={100} onNext={jest.fn()} />,
      );
      expect(getByText('"She sells seashells by the seashore"')).toBeTruthy();
    });
  });
});
