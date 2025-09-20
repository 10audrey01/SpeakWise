import React from 'react';
import { render, fireEvent, within, act } from '@testing-library/react-native';
import AnalysisModal from '@/components/AnalysisModal';
import { AnalysisResultData } from '@/types/AnalysisResultData';
import { Audio } from 'expo-av';
import * as Speech from 'expo-speech';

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

jest.mock('expo-av', () => ({
  Audio: {
    Sound: {
      createAsync: jest.fn(() =>
        Promise.resolve({ sound: { playAsync: jest.fn(), unloadAsync: jest.fn(), stopAsync: jest.fn() } }),
      ),
    },
    setAudioModeAsync: jest.fn(),
  },
}));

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

jest.mock('expo-speech', () => ({
  speak: jest.fn(),
  stop: jest.fn(),
}));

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
  const mockOnClose = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    mockUseSpeechAnalysis.mockReturnValue({
      analyseSpeech: mockAnalyseSpeech,
      isLoading: false,
      error: null,
    });

    // Reset recording state
    const expoAudio = require('expo-audio');
    expoAudio.__setIsRecording(false);
  });

  it('renders record button when visible is true', () => {
    const { getByRole, queryByTestId } = render(<AnalysisModal prompts={[]} visible={true} onClose={jest.fn()} />);
    expect(queryByTestId('analysis-modal')).toBeTruthy();
    expect(getByRole('button', { name: 'Record' })).toBeTruthy();
  });

  it('renders the correct prompt when provided', () => {
    const { getByText } = render(
      <AnalysisModal prompts={['She sells seashells by the seashore.', 'Another prompt']} visible={true} onClose={jest.fn()} />,
    );
    expect(getByText('"She sells seashells by the seashore."')).toBeTruthy();
  });

  it('does not render when visible is false', () => {
    const { queryByText, queryByTestId } = render(<AnalysisModal prompts={[]} visible={false} onClose={jest.fn()} />);
    expect(queryByTestId('analysis-modal')).toBeNull();
    expect(queryByText(/Record/i)).toBeNull();
  });

  it('shows loading state when isLoading is true', () => {
    mockUseSpeechAnalysis.mockReturnValue({
      analyseSpeech: mockAnalyseSpeech,
      isLoading: true,
      error: null,
    });
    const { queryByTestId } = render(<AnalysisModal prompts={[]} visible={true} onClose={jest.fn()} />);
    expect(queryByTestId('loading-indicator')).toBeTruthy();
  });

  it('records, stops, and confirms audio for analysis', async () => {
    mockAnalyseSpeech.mockResolvedValue(mockAnalysisResult);
    const { getByRole, getByText, findByText, rerender } = render(
      <AnalysisModal prompts={['She sells seashells by the seashore.']} visible={true} onClose={jest.fn()} />,
    );
    const mockedAudio = require('expo-audio');

    await act(async () => {
      fireEvent.press(getByRole('button', { name: 'Record' }));
    });
    mockedAudio.__setIsRecording(true);
    // Rerender to reflect the updated isRecording state
    rerender(<AnalysisModal prompts={['She sells seashells by the seashore.']} visible={true} onClose={jest.fn()} />);
    await findByText(/Stop/i);

    await act(async () => {
      fireEvent.press(getByText(/Stop/i));
    });
    await act(async () => {
      fireEvent.press(getByText(/Confirm & get feedback/i));
    });

    expect(mockAnalyseSpeech).toHaveBeenCalledWith('She sells seashells by the seashore.', {
      uri: 'file:///mock.wav',
      name: 'user-recording.wav',
      type: 'audio/wav',
    });
  });

  it('shows feedback with issues and phoneme errors', async () => {
    mockAnalyseSpeech.mockResolvedValue(mockAnalysisResult);

    const { getByRole, getByText, findByText, findByTestId, queryByTestId, rerender } = render(
      <AnalysisModal prompts={[]} visible={true} onClose={jest.fn()} />,
    );

    // Mock the recording state changes
    const mockedAudio = require('expo-audio');

    await act(async () => {
      fireEvent.press(getByRole('button', { name: 'Record' }));
    });
    mockedAudio.__setIsRecording(true);
    // Rerender to reflect the updated isRecording state
    rerender(<AnalysisModal prompts={[]} visible={true} onClose={jest.fn()} />);

    await act(async () => {
      await findByText(/Stop/i);
      fireEvent.press(getByText(/Stop/i));
    });
    await act(async () => {
      fireEvent.press(getByText(/Confirm & get feedback/i));
    });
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

    const { getByRole, getByText, findByText, findByTestId, queryByTestId, rerender } = render(
      <AnalysisModal prompts={[]} visible={true} onClose={jest.fn()} />,
    );

    // Mock the recording state changes
    const mockedAudio = require('expo-audio');

    await act(async () => {
      fireEvent.press(getByRole('button', { name: 'Record' }));
    });
    mockedAudio.__setIsRecording(true);
    // Rerender to reflect the updated isRecording state
    rerender(<AnalysisModal prompts={[]} visible={true} onClose={jest.fn()} />);

    await act(async () => {
      await findByText(/Stop/i);
      fireEvent.press(getByText(/Stop/i));
    });
    await act(async () => {
      fireEvent.press(getByText(/Confirm & get feedback/i));
    });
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

    const { getByRole, getByText, findByText, findByTestId, queryByTestId, rerender } = render(
      <AnalysisModal prompts={[]} visible={true} onClose={jest.fn()} />,
    );

    // Mock the recording state changes
    const mockedAudio = require('expo-audio');

    await act(async () => {
      fireEvent.press(getByRole('button', { name: 'Record' }));
    });
    mockedAudio.__setIsRecording(true);
    // Rerender to reflect the updated isRecording state
    rerender(<AnalysisModal prompts={[]} visible={true} onClose={jest.fn()} />);

    await act(async () => {
      await findByText(/Stop/i);
      fireEvent.press(getByText(/Stop/i));
    });
    await act(async () => {
      fireEvent.press(getByText(/Confirm & get feedback/i));
    });

    await findByTestId('analysis-complete');

    expect(getByText('Unable to analyse audio')).toBeTruthy();
    expect(
      getByText('Sorry, there was an error analysing your audio. We have no feedback to give you right now.'),
    ).toBeTruthy();
    expect(getByText('Try again')).toBeTruthy();
  });

  it('calls analyseSpeech again when Try Again is pressed after error', async () => {
    mockAnalyseSpeech
      .mockResolvedValueOnce(null) // first call -> error
      .mockResolvedValueOnce(mockAnalysisNoErrorsResult); // second call -> success

    const { getByRole, getByText, findByText, findByTestId, queryByTestId, rerender } = render(
      <AnalysisModal prompts={[]} visible={true} onClose={jest.fn()} />,
    );

    // Mock the recording state changes
    const mockedAudio = require('expo-audio');

    await act(async () => {
      fireEvent.press(getByRole('button', { name: 'Record' }));
    });
    mockedAudio.__setIsRecording(true);
    // Rerender to reflect the updated isRecording state
    rerender(<AnalysisModal prompts={[]} visible={true} onClose={jest.fn()} />);

    await act(async () => {
      await findByText(/Stop/i);
      fireEvent.press(getByText(/Stop/i));
    });
    await act(async () => {
      fireEvent.press(getByText(/Confirm & get feedback/i));
    });

    await findByTestId('analysis-complete'); // error alert present

    await act(async () => {
      fireEvent.press(getByText('Try again'));
    });
    await findByTestId('analysis-complete'); // success headline present

    expect(getByText(/Well Done!/i)).toBeTruthy();
    expect(mockAnalyseSpeech).toHaveBeenCalledTimes(2);
  });

  it('opens exit dialog when close button is pressed', async () => {
    const { getByTestId, getByText, queryByTestId } = render(
      <AnalysisModal prompts={[]} visible={true} onClose={jest.fn()} />,
    );
    await act(async () => {
      fireEvent.press(getByTestId('close-modal'));
    });
    expect(getByText('Are you sure you want to exit?')).toBeTruthy();
    expect(queryByTestId('analysis-modal')).toBeTruthy();
  });

  it('calls onClose when exit is confirmed', async () => {
    const handleClose = jest.fn();
    const { getByTestId, getByText } = render(<AnalysisModal prompts={[]} visible={true} onClose={handleClose} />);
    await act(async () => {
      fireEvent.press(getByTestId('close-modal'));
    });
    await act(async () => {
      fireEvent.press(getByText('Confirm'));
    });
    expect(handleClose).toHaveBeenCalled();
  });

  it('calls TTS when Coach button is pressed', async () => {
    mockAnalyseSpeech.mockResolvedValue(mockAnalysisResult);
    const { getByRole, getByText, getByTestId, findByText, findByTestId, rerender } = render(
      <AnalysisModal
        prompts={[]}
        visible={true}
        onClose={mockOnClose}
        // No onPressCoach provided, so defaultCoachPress (TTS) is used
      />,
    );

    // Mock the recording state changes
    const mockedAudio = require('expo-audio');
    await act(async () => {
      fireEvent.press(getByRole('button', { name: 'Record' }));
    });
    mockedAudio.__setIsRecording(true);
    // Rerender to reflect the updated isRecording state
    rerender(<AnalysisModal prompts={[]} visible={true} onClose={jest.fn()} />);

    await act(async () => {
      await findByText(/Stop/i);
      fireEvent.press(getByText(/Stop/i));
    });
    await act(async () => {
      fireEvent.press(getByText(/Confirm & get feedback/i));
    });
    await findByTestId('analysis-complete');

    // Find and press the Coach button
    const coachBtn = await getByTestId('btn-coach');
    fireEvent.press(coachBtn);

    expect(Speech.speak).toHaveBeenCalled();
  });

  it('plays user recording when You button is pressed and recording exists', async () => {
    mockAnalyseSpeech.mockResolvedValue(mockAnalysisResult);

    const playSpy = jest.spyOn(Audio.Sound, 'createAsync');
    const { getByRole, getByText, findByTestId, findByText, rerender } = render(
      <AnalysisModal
        prompts={[]}
        visible={true}
        onClose={mockOnClose}
        // No onPressYou provided, so defaultYouPress is used
      />,
    );

    // Mock the recording state changes
    const mockedAudio = require('expo-audio');

    await act(async () => {
      fireEvent.press(getByRole('button', { name: 'Record' }));
    });
    mockedAudio.__setIsRecording(true);
    // Rerender to reflect the updated isRecording state
    rerender(<AnalysisModal prompts={[]} visible={true} onClose={jest.fn()} />);

    await act(async () => {
      await findByText(/Stop/i);
      fireEvent.press(getByText(/Stop/i));
    });
    await act(async () => {
      fireEvent.press(getByText(/Confirm & get feedback/i));
    });

    // Find and press the You button
    const youBtn = await findByTestId('btn-you');
    fireEvent.press(youBtn);

    // The defaultYouPress calls handlePlay, which plays the recording.
    expect(playSpy).toHaveBeenCalled();
  });
});
