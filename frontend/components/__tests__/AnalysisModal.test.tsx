import { render, fireEvent, within } from '@testing-library/react-native';
import React from 'react';
import AnalysisModal from '@/components/AnalysisModal';
import { AnalysisResultData } from '@/types/AnalysisResultData';

// Mock useSafeAreaInsets
jest.mock('react-native-safe-area-context', () => {
  const actual = jest.requireActual('react-native-safe-area-context');
  return {
    ...actual,
    useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
  };
});

// Suppress act warnings for this test file only (for SemiCircleProgressBar animations)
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
const mockAnalyseSpeech = jest.fn();
const mockUseSpeechAnalysis = require('@/hooks/useSpeechAnalysis').default;

const mockAnalysisResult: AnalysisResultData = {
  isCorrect: false,
  referenceText: 'She sells seashells by the seashore.',
  phonemeTranscription: [
    'sh',
    'e',
    's',
    'e',
    'l',
    'z',
    's',
    'i',
    'sh',
    'e',
    'l',
    'z',
    'b',
    'aɪ',
    'ð',
    'ə',
    's',
    'i',
    'ʃ',
    'ɔr',
  ],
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

    fireEvent.press(getByText(/Analyse Speech/i));
    await findByTestId('analysis-complete');

    const issuesAccordion = await findByTestId('potential-issues-accordion');
    const { getByText: getByTextWithinIssues } = within(issuesAccordion);

    expect(queryByTestId('analysis-complete')).toBeTruthy();
    expect(queryByTestId('potential-issues-accordion')).toBeTruthy();
    expect(queryByTestId('phoneme-errors-accordion')).toBeTruthy();
    expect(getByTextWithinIssues('• Slow rate')).toBeTruthy();
    expect(getByTextWithinIssues('• Imprecise consonants')).toBeTruthy();
  });

  it('shows success when analysis has no errors', async () => {
    mockAnalyseSpeech.mockResolvedValue(mockAnalysisNoErrorsResult);

    const { getByText, findByTestId, queryByTestId } = render(<AnalysisModal visible={true} onClose={jest.fn()} />);

    fireEvent.press(getByText(/Analyse Speech/i));
    await findByTestId('analysis-complete');

    expect(getByText(/Well Done!/i)).toBeTruthy();
    expect(getByText(/You pronounced that perfectly/i)).toBeTruthy();
    expect(getByText(/\"She sells seashells by the seashore.\"/)).toBeTruthy();
    expect(getByText(/Next Prompt/)).toBeTruthy();

    // Should NOT show the issues or phoneme accordions
    expect(queryByTestId('potential-issues-accordion')).toBeNull();
    expect(queryByTestId('phoneme-errors-accordion')).toBeNull();
  });

  it('shows error message when analysis fails', async () => {
    mockAnalyseSpeech.mockResolvedValue(null);

    const { getByText, findByTestId } = render(<AnalysisModal visible={true} onClose={jest.fn()} />);

    fireEvent.press(getByText(/Analyse Speech/i));
    await findByTestId('analysis-complete');
    // Error message and Try Again button should be visible
    expect(getByText('Unable to analyse audio')).toBeTruthy();
    expect(
      getByText('Sorry, there was an error analysing your audio. We have no feedback to give you right now.'),
    ).toBeTruthy();
    expect(getByText('Try again')).toBeTruthy();
  });

  it('calls analyseSpeech again when Try Again is pressed after error', async () => {
    mockAnalyseSpeech.mockResolvedValueOnce(null); // First call fails
    mockAnalyseSpeech.mockResolvedValueOnce(mockAnalysisNoErrorsResult); // Second call succeeds

    const { getByText, findByTestId } = render(<AnalysisModal visible={true} onClose={jest.fn()} />);

    fireEvent.press(getByText(/Analyse Speech/i));
    await findByTestId('analysis-complete');

    // Press Try Again
    fireEvent.press(getByText('Try again'));
    await findByTestId('analysis-complete');
    expect(getByText(/Well Done!/i)).toBeTruthy();
    expect(mockAnalyseSpeech).toHaveBeenCalledTimes(2);
  });

  it('opens exit dialog when close button is pressed', () => {
    const { getByTestId, getByText, queryByTestId } = render(<AnalysisModal visible={true} onClose={jest.fn()} />);

    fireEvent.press(getByTestId('close-modal'));
    expect(getByText('Are you sure you want to exit?')).toBeTruthy();
    expect(queryByTestId('analysis-modal')).toBeTruthy(); // Modal should still be open
  });

  it('calls onClose when exit is confirmed', () => {
    const handleClose = jest.fn();
    const { getByTestId, getByText, queryByTestId } = render(<AnalysisModal visible={true} onClose={handleClose} />);
    fireEvent.press(getByTestId('close-modal'));
    fireEvent.press(getByText('Confirm'));

    expect(handleClose).toHaveBeenCalled();
  });
});
