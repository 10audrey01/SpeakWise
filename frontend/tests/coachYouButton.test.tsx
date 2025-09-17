/**
 * @file tests/CoachYouButton.test.tsx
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

// nativewind-utils
jest.mock('@gluestack-ui/utils/nativewind-utils', () => {
  const tva = () => ((/* map */) => '');
  return {
    tva,
    withStyleContext: (Comp: any) => Comp,
    useStyleContext: () => ({ variant: 'solid', action: 'secondary' }),
  };
}, { virtual: true });

// Expo bits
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

// Speech hook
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

describe('Analysis modal (via CoachYouButton test file)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseSpeechAnalysis.mockReturnValue({
      analyseSpeech: mockAnalyseSpeech,
      isLoading: false,
      error: null,
    });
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

  it('retries when Try again is pressed after a failure', async () => {
    mockAnalyseSpeech.mockResolvedValueOnce(null).mockResolvedValueOnce(mockAnalysisNoErrorsResult);

    const { getByText, findByTestId } = render(<AnalysisModal visible={true} onClose={jest.fn()} />);

    await act(async () => { fireEvent.press(getByText(/Analyse Speech/i)); });
    // Error branch: wait for error copy, not analysis-complete
    await act(async () => { getByText('Unable to analyse audio'); });

    await act(async () => { fireEvent.press(getByText('Try again')); });
    // Success branch: now analysis-complete should appear
    await findByTestId('analysis-complete');

    expect(getByText(/Well Done!/i)).toBeTruthy();
    expect(mockAnalyseSpeech).toHaveBeenCalledTimes(2);
  });
});
