/**
 * @file components/__tests__/AnalysisModal.test.tsx
 */

jest.mock('react-native/Libraries/Animated/NativeAnimatedHelper', () => ({}), { virtual: true });
jest.mock('react-native/Libraries/Animated/NativeAnimatedHelper.js', () => ({}), { virtual: true });

// Mock your local alert wrapper to render plain RN components
jest.mock('@/components/ui/alert', () => {
  const React = require('react');
  const { View, Text } = require('react-native');
  const Alert = React.forwardRef((props: any, ref: any) => <View ref={ref} {...props} />);
  const AlertText = (props: any) => <Text {...props} />;
  const AlertIcon = (props: any) => <View {...props} />;
  const AlertIndicator = (props: any) => <View {...props} />;
  return { __esModule: true, Alert, AlertText, AlertIcon, AlertIndicator, default: Alert };
}, { virtual: true });

// nativewind-utils: keep tva callable
jest.mock('@gluestack-ui/utils/nativewind-utils', () => {
  const tva = () => ((/* map */) => '');
  return {
    tva,
    withStyleContext: (Comp: any) => Comp,
    useStyleContext: () => ({ variant: 'solid', action: 'secondary' }),
  };
}, { virtual: true });

// Expo / fonts / icons
jest.mock('expo-asset', () => ({ Asset: { fromModule: () => ({ uri: 'file:///mock.wav' }) } }));
jest.mock('@expo/vector-icons/FontAwesome', () => {
  const React = require('react'); const { View } = require('react-native');
  return (props: any) => <View {...props} />;
}, { virtual: true });
jest.mock('expo-font', () => ({ loadAsync: jest.fn() }), { virtual: true });

// TTS no-op
jest.mock('expo-speech', () => ({ speak: jest.fn(), stop: jest.fn() }));

// Safe area
jest.mock('react-native-safe-area-context', () => {
  const actual = jest.requireActual('react-native-safe-area-context');
  const { View } = jest.requireActual('react-native');
  return { ...actual, useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }), SafeAreaView: View };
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

// Mock useSpeechAnalysis
jest.mock('@/hooks/useSpeechAnalysis');

import React from 'react';
import { render, fireEvent, within, act } from '@testing-library/react-native';
import AnalysisModal from '@/components/AnalysisModal';
import { AnalysisResultData } from '@/types/AnalysisResultData';

const mockAnalyseSpeech = jest.fn();
const mockUseSpeechAnalysis = require('@/hooks/useSpeechAnalysis').default;

const mockAnalysisResult: AnalysisResultData = {
  isCorrect: false,
  referenceText: 'She sells seashells by the seashore.',
  phonemeTranscription: ['sh','e','s','e','l','z','s','i','sh','e','l','z','b','aɪ','ð','ə','s','i','ʃ','ɔr'],
  overallScore: 75,
  potentialIssues: ['Slow rate', 'Imprecise consonants'],
  phonemeErrors: [{ intended: 'sh', given: 's', position: 5 }],
};

const mockAnalysisNoErrorsResult: AnalysisResultData = {
  isCorrect: true,
  referenceText: 'She sells seashells by the seashore.',
  overallScore: 100,
  potentialIssues: [],
  phonemeErrors: [],
};

describe('Analysis modal', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseSpeechAnalysis.mockReturnValue({
      analyseSpeech: mockAnalyseSpeech,
      isLoading: false,
      error: null,
    });
  });

  it('renders with Analyse Speech button when visible is true', () => {
    const { getByText, queryByTestId } = render(<AnalysisModal visible={true} onClose={jest.fn()} />);
    expect(queryByTestId('analysis-modal')).toBeTruthy();
    expect(getByText(/Analyse Speech/i)).toBeTruthy();
  });

  it('does not render when visible is false', () => {
    const { queryByText, queryByTestId } = render(<AnalysisModal visible={false} onClose={jest.fn()} />);
    expect(queryByTestId('analysis-modal')).toBeNull();
    expect(queryByText(/Analyse Speech/i)).toBeNull();
  });

  it('shows loading state when isLoading is true', () => {
    mockUseSpeechAnalysis.mockReturnValue({
      analyseSpeech: mockAnalyseSpeech,
      isLoading: true,
      error: null,
    });
    const { queryByTestId } = render(<AnalysisModal visible={true} onClose={jest.fn()} />);
    expect(queryByTestId('loading-indicator')).toBeTruthy();
  });

  it('shows feedback with issues and phoneme errors', async () => {
    mockAnalyseSpeech.mockResolvedValue(mockAnalysisResult);

    const { getByText, findByTestId, queryByTestId } = render(<AnalysisModal visible={true} onClose={jest.fn()} />);

    await act(async () => { fireEvent.press(getByText(/Analyse Speech/i)); });
    await findByTestId('analysis-complete');

    const issuesAccordion = await findByTestId('potential-issues-accordion');
    const { getByText: getWithinIssues } = within(issuesAccordion);

    expect(queryByTestId('analysis-complete')).toBeTruthy();
    expect(queryByTestId('potential-issues-accordion')).toBeTruthy();
    expect(queryByTestId('phoneme-errors-accordion')).toBeTruthy();
    expect(getWithinIssues('• Slow rate')).toBeTruthy();
    expect(getWithinIssues('• Imprecise consonants')).toBeTruthy();
  });

  it('shows success when analysis has no errors', async () => {
    mockAnalyseSpeech.mockResolvedValue(mockAnalysisNoErrorsResult);

    const { getByText, findByTestId, queryByTestId } = render(<AnalysisModal visible={true} onClose={jest.fn()} />);

    await act(async () => { fireEvent.press(getByText(/Analyse Speech/i)); });
    await findByTestId('analysis-complete');

    expect(getByText(/Well Done!/i)).toBeTruthy();
    expect(getByText(/You pronounced that perfectly/i)).toBeTruthy();
    expect(getByText(/"She sells seashells by the seashore."/)).toBeTruthy();
    expect(getByText(/Next Prompt/)).toBeTruthy();

    expect(queryByTestId('potential-issues-accordion')).toBeNull();
    expect(queryByTestId('phoneme-errors-accordion')).toBeNull();
  });

  it('shows error message when analysis fails', async () => {
    mockAnalyseSpeech.mockResolvedValue(null);

    const { getByText, findByTestId } = render(<AnalysisModal visible={true} onClose={jest.fn()} />);

    await act(async () => { fireEvent.press(getByText(/Analyse Speech/i)); });

    // Error path now also provides analysis-complete testID on Alert
    await findByTestId('analysis-complete');

    expect(getByText('Unable to analyse audio')).toBeTruthy();
    expect(
      getByText('Sorry, there was an error analysing your audio. We have no feedback to give you right now.')
    ).toBeTruthy();
    expect(getByText('Try again')).toBeTruthy();
  });

  it('calls analyseSpeech again when Try Again is pressed after error', async () => {
    mockAnalyseSpeech
      .mockResolvedValueOnce(null) // first call -> error
      .mockResolvedValueOnce(mockAnalysisNoErrorsResult); // second call -> success

    const { getByText, findByTestId } = render(<AnalysisModal visible={true} onClose={jest.fn()} />);

    await act(async () => { fireEvent.press(getByText(/Analyse Speech/i)); });
    await findByTestId('analysis-complete'); // error alert present

    await act(async () => { fireEvent.press(getByText('Try again')); });
    await findByTestId('analysis-complete'); // success headline present

    expect(getByText(/Well Done!/i)).toBeTruthy();
    expect(mockAnalyseSpeech).toHaveBeenCalledTimes(2);
  });

  it('opens exit dialog when close button is pressed', async () => {
    const { getByTestId, getByText, queryByTestId } = render(<AnalysisModal visible={true} onClose={jest.fn()} />);
    await act(async () => { fireEvent.press(getByTestId('close-modal')); });
    expect(getByText('Are you sure you want to exit?')).toBeTruthy();
    expect(queryByTestId('analysis-modal')).toBeTruthy();
  });

  it('calls onClose when exit is confirmed', async () => {
    const handleClose = jest.fn();
    const { getByTestId, getByText } = render(<AnalysisModal visible={true} onClose={handleClose} />);
    await act(async () => { fireEvent.press(getByTestId('close-modal')); });
    await act(async () => { fireEvent.press(getByText('Confirm')); });
    expect(handleClose).toHaveBeenCalled();
  });
});