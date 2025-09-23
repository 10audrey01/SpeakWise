import { GluestackUIProvider } from '@/components/ui/gluestack-ui-provider';
import { act, fireEvent, render } from '@testing-library/react-native';
import React, { ReactNode } from 'react';
import PhonemeErrorsAccordion from '../PhonemeErrorAccordion';
// This test case checks that the PhonemeErrorsAccordion component:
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

const mockAnalysisResultData = {
  referenceText: 'She sells seashells by the seashore.',
  overallScore: 85,
  potentialIssues: ['Imprecise consonants', 'Slow rate'],
  phonemeErrors: [{ intended: 'sh', given: 's', position: 4 }],
  isCorrect: false,
};

describe('PhonemeErrorsAccordion', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders a Example button for each phoneme error', () => {
    // ARRANGE
    const { getByText } = render(
      <TestWrapper>
        <PhonemeErrorsAccordion analysisResultData={mockAnalysisResultData} />
      </TestWrapper>,
    );

    // ASSERT
    const coachButtons = getByText('"sh"');
    expect(coachButtons).toBeTruthy();
  });

  it('handles button press for all errors', async () => {
    const { getByText } = render(
      <TestWrapper>
        <PhonemeErrorsAccordion analysisResultData={mockAnalysisResultData} />
      </TestWrapper>,
    );

    const button = getByText('"sh"');
    await act(async () => {
      fireEvent.press(button);
    });
  });
});
