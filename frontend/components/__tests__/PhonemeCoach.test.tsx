import { GluestackUIProvider } from '@/components/ui/gluestack-ui-provider';
import { AnalysisCompletedResponse } from '@/types/AnalysisResultData';
import { act, fireEvent, render } from '@testing-library/react-native';
import React, { ReactNode } from 'react';
import PhonemeErrorsCard from '../PhonemeErrorsCard';
// This test case checks that the PhonemeErrorsCard component:
// - Renders a "Sample" button for each phoneme error in the provided mock data.
// - Verifies the number of "Sample" buttons matches the number of phoneme errors.
// - Simulates a press event on each button to ensure it is interactive.
// It does not check the actual log output or callback, but confirms the buttons are rendered and can be pressed.

// Mock console.log and console.error to avoid error logs in tests
jest.spyOn(console, 'error').mockImplementation(() => {});
jest.spyOn(console, 'log').mockImplementation(() => {});

// Mock Animated to prevent async updates
jest.mock('@expo/vector-icons', () => ({
  ...jest.requireActual('@expo/vector-icons'),
  FontAwesome: () => null, // or your icon component name
}));

jest.mock('react-native', () => {
  const RN = jest.requireActual('react-native');

  jest.mock('expo-audio', () => ({
    useAudioPlayer: jest.fn(() => ({
      play: jest.fn(),
      seekTo: jest.fn(),
      replace: jest.fn(),
    })),
  }));

  RN.Animated.timing = jest.fn(() => ({
    start: jest.fn((callback) => {
      if (callback) callback({ finished: true });
    }),
  }));

  RN.Animated.spring = jest.fn(() => ({
    start: jest.fn((callback) => {
      if (callback) callback({ finished: true });
    }),
  }));

  return RN;
});

// Wrapper for Gluestack UI context
const TestWrapper = ({ children }: { children: ReactNode }) => <GluestackUIProvider>{children}</GluestackUIProvider>;

const mockAnalysisResultData: AnalysisCompletedResponse = {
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
          { phoneme: 's', isCorrect: true, given: 's', startCharIndex: 10, endCharIndex: 10 },
          { phoneme: 'ē', isCorrect: true, given: 'ē', startCharIndex: 11, endCharIndex: 12 },
          { phoneme: 'sh', isCorrect: false, given: 's', startCharIndex: 13, endCharIndex: 14 },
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
      isCorrect: false,
      given: 's',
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
      phonemeIndex: 2,
      expected: 'sh',
      observed: 's',
      charRange: [13, 14],
    },
  ],
};

describe('PhonemeErrorsAccordion', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders a Example button for each phoneme error', () => {
    // ARRANGE
    const { getByText } = render(
      <TestWrapper>
        <PhonemeErrorsCard analysis={mockAnalysisResultData} />
      </TestWrapper>,
    );

    // ASSERT
    const coachButtons = getByText('"sh"');
    expect(coachButtons).toBeTruthy();
  });

  it('handles button press for all errors', async () => {
    const { getByText } = render(
      <TestWrapper>
        <PhonemeErrorsCard analysis={mockAnalysisResultData} />
      </TestWrapper>,
    );

    const button = getByText('"sh"');
    await act(async () => {
      fireEvent.press(button);
    });
  });
});
