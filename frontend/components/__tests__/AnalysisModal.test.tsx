import AnalysisModal from '@/components/AnalysisModal';
import { AnalysisResultData } from '@/types/AnalysisResultData';
import { act, fireEvent, render, within } from '@testing-library/react-native';
import { Audio } from 'expo-av';
import * as Speech from 'expo-speech';
import React from 'react';

// --- Mock Firebase (avoid parsing firestore/auth ESM) ---
jest.mock('firebase/auth', () => ({
  onAuthStateChanged: jest.fn(),
  signInWithCredential: jest.fn(),
  signOut: jest.fn(),
}));
jest.mock('@/config/firebaseConfig', () => ({
  auth: { currentUser: null },
  db: {},
}));
jest.mock('firebase/firestore', () => ({
  addDoc: jest.fn(),
  collection: jest.fn(),
  doc: jest.fn(),
  serverTimestamp: jest.fn(),
}));

// --- Safe area ---
jest.mock('react-native-safe-area-context', () => {
  const actual = jest.requireActual('react-native-safe-area-context');
  const { View } = jest.requireActual('react-native');
  return { ...actual, useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }), SafeAreaView: View };
});

// Vector icon mocks (avoid setState act warnings inside icon components)
jest.mock('@expo/vector-icons/FontAwesome', () => {
  const React = require('react');
  const { Text } = require('react-native');
  return (props: any) => <Text {...props}>FA</Text>;
});
jest.mock('@expo/vector-icons/FontAwesome5', () => {
  const React = require('react');
  const { Text } = require('react-native');
  return (props: any) => <Text {...props}>FA5</Text>;
});
jest.mock('@expo/vector-icons/MaterialIcons', () => {
  const React = require('react');
  const { Text } = require('react-native');
  return (props: any) => <Text {...props}>MI</Text>;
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

// --- Mock useSpeechAnalysis ---
jest.mock('@/hooks/useSpeechAnalysis');

// --- Expo AV mock ---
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

// --- Expo Speech mock ---
jest.mock('expo-speech', () => ({
  speak: jest.fn(),
  stop: jest.fn(),
}));

// Remove the existing react-native mock and replace with this:
jest.mock('react-native', () => {
  const RN = jest.requireActual('react-native');

  // Only mock specific components that need mocking
  const MockedAlert = {
    alert: jest.fn(),
  };

  return Object.defineProperty(RN, 'Alert', {
    value: MockedAlert,
    writable: true,
  });
});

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

// Mock console.log to avoid logs in tests
jest.spyOn(console, 'log').mockImplementation(() => {});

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
    const { getByTestId, queryByTestId } = render(<AnalysisModal prompts={[]} visible={true} onClose={jest.fn()} />);
    expect(queryByTestId('analysis-modal')).toBeTruthy();
    expect(getByTestId('record-button')).toBeTruthy();
  });

  it('renders the correct prompt when provided', () => {
    const { getByText } = render(
      <AnalysisModal
        prompts={['She sells seashells by the seashore.', 'Another prompt']}
        visible={true}
        onClose={jest.fn()}
      />,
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
    const { getByTestId, getByText, findByText, rerender } = render(
      <AnalysisModal prompts={['She sells seashells by the seashore.']} visible={true} onClose={jest.fn()} />,
    );
    const mockedAudio = require('expo-audio');

    await act(async () => {
      fireEvent.press(getByTestId('record-button'));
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

    const { getByTestId, getByText, findByText, findByTestId, queryByTestId, rerender } = render(
      <AnalysisModal prompts={[]} visible={true} onClose={jest.fn()} />,
    );

    // Mock the recording state changes
    const mockedAudio = require('expo-audio');

    await act(async () => {
      fireEvent.press(getByTestId('record-button'));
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

    const issuesCard = await findByTestId('potential-issues-card');
    const phonemeErrorsCard = await findByTestId('phoneme-errors-card');
    const { getByText: getWithinIssues } = within(issuesCard);

    expect(queryByTestId('analysis-complete')).toBeTruthy();
    expect(queryByTestId('potential-issues-card')).toBeTruthy();
    expect(queryByTestId('phoneme-errors-card')).toBeTruthy();
    expect(getWithinIssues('• Slow rate')).toBeTruthy();
    expect(getWithinIssues('• Imprecise consonants')).toBeTruthy();
  });

  // NOTE: this test is for a multi-prompt flow -> expect "Next Prompt"
  it('shows success when analysis has no errors (multi-prompt -> Next Prompt)', async () => {
    mockAnalyseSpeech.mockResolvedValue(mockAnalysisNoErrorsResult);

    const prompts = ['First prompt', 'Second prompt'];
    const { getByTestId, getByText, findByText, findByTestId, queryByTestId, rerender } = render(
      <AnalysisModal prompts={prompts} visible={true} onClose={jest.fn()} />,
    );

    const mockedAudio = require('expo-audio');

    await act(async () => {
      fireEvent.press(getByTestId('record-button'));
    });
    mockedAudio.__setIsRecording(true);
    rerender(<AnalysisModal prompts={prompts} visible={true} onClose={jest.fn()} />);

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
    expect(getByText(/Next Prompt/i)).toBeTruthy(); // multi-prompt -> Next Prompt

    expect(queryByTestId('potential-issues-card')).toBeNull();
    expect(queryByTestId('phoneme-errors-card')).toBeNull();
  });

  it('shows error message when analysis fails', async () => {
    mockAnalyseSpeech.mockResolvedValue(null);
    mockUseSpeechAnalysis.mockReturnValue({
      analyseSpeech: mockAnalyseSpeech,
      isLoading: false,
      error: 'Analysis failed',
    });

    const mockAlert = require('react-native').Alert;

    const { getByTestId, getByText, findByText, findByTestId, queryByTestId, rerender } = render(
      <AnalysisModal prompts={[]} visible={true} onClose={jest.fn()} />,
    );

    const mockedAudio = require('expo-audio');

    await act(async () => {
      fireEvent.press(getByTestId('record-button'));
    });
    mockedAudio.__setIsRecording(true);
    rerender(<AnalysisModal prompts={[]} visible={true} onClose={jest.fn()} />);

    await act(async () => {
      await findByText(/Stop/i);
      fireEvent.press(getByText(/Stop/i));
    });
    await act(async () => {
      fireEvent.press(getByText(/Confirm & get feedback/i));
    });

    expect(mockAlert.alert).toHaveBeenCalledWith(
      'Error Analysing Speech',
      'There was an error analysing your speech. Please try again.',
      [
        {
          text: 'Go Back',
          onPress: expect.any(Function),
          style: 'cancel',
        },
        {
          text: 'Try Again',
          onPress: expect.any(Function),
        },
      ],
    );
  });

  it('calls analyseSpeech again when Try Again is pressed after error', async () => {
    mockAnalyseSpeech
      .mockResolvedValueOnce(null) // first call -> error
      .mockResolvedValueOnce(mockAnalysisNoErrorsResult); // second call -> success

    mockUseSpeechAnalysis.mockReturnValue({
      analyseSpeech: mockAnalyseSpeech,
      isLoading: false,
      error: 'Analysis failed',
    });

    const { getByTestId, getByText, findByText, findByTestId, rerender } = render(
      <AnalysisModal prompts={[]} visible={true} onClose={jest.fn()} />,
    );
    const mockAlert = require('react-native').Alert;
    const mockedAudio = require('expo-audio');

    await act(async () => {
      fireEvent.press(getByTestId('record-button'));
    });
    mockedAudio.__setIsRecording(true);
    rerender(<AnalysisModal prompts={[]} visible={true} onClose={jest.fn()} />);

    await act(async () => {
      await findByText(/Stop/i);
      fireEvent.press(getByText(/Stop/i));
    });
    await act(async () => {
      fireEvent.press(getByText(/Confirm & get feedback/i));
    });

    const alertCall = mockAlert.alert.mock.calls[0];
    const tryAgainButton = alertCall[2].find((button: any) => button.text === 'Try Again');

    await act(async () => {
      tryAgainButton.onPress();
    });

    await findByTestId('analysis-complete'); 

    expect(getByText(/Well Done!/i)).toBeTruthy();
    expect(mockAnalyseSpeech).toHaveBeenCalledTimes(2);
  });

  it('opens exit dialog when close button is pressed', async () => {
    const mockAlert = require('react-native').Alert;
    const { getByTestId, findByText } = render(
      <AnalysisModal prompts={[]} visible={true} onClose={jest.fn()} />,
    );
    await act(async () => {
      fireEvent.press(getByTestId('close-modal'));
    });

     expect(mockAlert.alert).toHaveBeenCalledWith(
      'Are you sure you want to exit?',
      'If you exit now, you might miss feedback from the remaining prompts.',
      [
        {
          text: 'Cancel',
          onPress: expect.any(Function),
          style: 'cancel',
        },
        {
          text: 'Ok',
          onPress: expect.any(Function),
        },
      ],
    );
  });

  it('calls onClose when exit is confirmed', async () => {
    const mockAlert = require('react-native').Alert;
    const handleClose = jest.fn();
    const { getByTestId } = render(<AnalysisModal prompts={[]} visible={true} onClose={handleClose} />);
    await act(async () => {
      fireEvent.press(getByTestId('close-modal'));
    });
    
    const alertCall = mockAlert.alert.mock.calls[0];
    const confirmButton = alertCall[2].find((button: any) => button.text === 'Ok');

    await act(async () => {
      confirmButton.onPress();
    });
    expect(handleClose).toHaveBeenCalled();
  });

  it('calls TTS when Coach button is pressed', async () => {
    mockAnalyseSpeech.mockResolvedValue(mockAnalysisResult);
    const { getByTestId, getByText, findByText, findByTestId, rerender } = render(
      <AnalysisModal prompts={[]} visible={true} onClose={mockOnClose} />,
    );

    const mockedAudio = require('expo-audio');
    await act(async () => {
      fireEvent.press(getByTestId('record-button'));
    });
    mockedAudio.__setIsRecording(true);
    rerender(<AnalysisModal prompts={[]} visible={true} onClose={jest.fn()} />);

    await act(async () => {
      await findByText(/Stop/i);
      fireEvent.press(getByText(/Stop/i));
    });
    await act(async () => {
      fireEvent.press(getByText(/Confirm & get feedback/i));
    });
    await findByTestId('analysis-complete');

    const coachBtn = await getByTestId('btn-coach');
    fireEvent.press(coachBtn);

    expect(Speech.speak).toHaveBeenCalled();
  });

  it('plays user recording when You button is pressed and recording exists', async () => {
    mockAnalyseSpeech.mockResolvedValue(mockAnalysisResult);

    const playSpy = jest.spyOn(Audio.Sound, 'createAsync');
    const { getByTestId, getByText, findByTestId, findByText, rerender } = render(
      <AnalysisModal prompts={[]} visible={true} onClose={mockOnClose} />,
    );

    const mockedAudio = require('expo-audio');

    await act(async () => {
      fireEvent.press(getByTestId('record-button'));
    });
    mockedAudio.__setIsRecording(true);
    rerender(<AnalysisModal prompts={[]} visible={true} onClose={jest.fn()} />);

    await act(async () => {
      await findByText(/Stop/i);
      fireEvent.press(getByText(/Stop/i));
    });
    await act(async () => {
      fireEvent.press(getByText(/Confirm & get feedback/i));
    });

    const youBtn = await findByTestId('btn-you');
    fireEvent.press(youBtn);

    expect(playSpy).toHaveBeenCalled();
  });

  // Single-prompt success -> CTA should be "Finish Practising"
  it('shows success (single prompt) and shows "Finish Practising"', async () => {
    mockAnalyseSpeech.mockResolvedValue(mockAnalysisNoErrorsResult);

    const { getByTestId, getByText, findByText, findByTestId, queryByTestId, rerender } = render(
      <AnalysisModal prompts={['She sells seashells by the seashore.']} visible={true} onClose={jest.fn()} />,
    );

    const mockedAudio = require('expo-audio');

    await act(async () => fireEvent.press(getByTestId('record-button')));
    mockedAudio.__setIsRecording(true);
    rerender(<AnalysisModal prompts={['She sells seashells by the seashore.']} visible={true} onClose={jest.fn()} />);
    await act(async () => {
      await findByText(/Stop/i);
      fireEvent.press(getByText(/Stop/i));
    });
    await act(async () => fireEvent.press(getByText(/Confirm & get feedback/i)));
    await findByTestId('analysis-complete');

    expect(getByText(/Well Done!/i)).toBeTruthy();
    expect(getByText(/You pronounced that perfectly/i)).toBeTruthy();
    expect(getByText(/"She sells seashells by the seashore."/)).toBeTruthy();
    expect(getByText(/Finish Practising/i)).toBeTruthy();

    expect(queryByTestId('potential-issues-card')).toBeNull();
    expect(queryByTestId('phoneme-errors-card')).toBeNull();
  });

  // Next prompt progression
  it('advances to the next prompt after feedback (Next Prompt)', async () => {
    mockAnalyseSpeech.mockResolvedValue(mockAnalysisNoErrorsResult);

    const prompts = ['First prompt', 'Second prompt'];
    const { getByText, findByText, findByTestId, rerender, queryByText, getByTestId } = render(
      <AnalysisModal prompts={prompts} visible={true} onClose={jest.fn()} />,
    );

    const mockedAudio = require('expo-audio');

    await act(async () => fireEvent.press(getByTestId('record-button')));
    mockedAudio.__setIsRecording(true);
    rerender(<AnalysisModal prompts={prompts} visible={true} onClose={jest.fn()} />);
    await act(async () => {
      await findByText(/Stop/i);
      fireEvent.press(getByText(/Stop/i));
    });
    await act(async () => fireEvent.press(getByText(/Confirm & get feedback/i)));
    await findByTestId('analysis-complete');

    await act(async () => fireEvent.press(getByText(/Next Prompt/i)));

    expect(queryByText(/Analysing your speech/)).toBeNull();
    expect(getByText('"Second prompt"')).toBeTruthy();
    expect(getByTestId('record-button')).toBeTruthy();
  });

  it('calls exitConfirmationAlert when modal onRequestClose is triggered', async () => {
    const mockAlert = require('react-native').Alert;
    const { getByTestId } = render(<AnalysisModal prompts={[]} visible={true} onClose={jest.fn()} />);
    
    const modal = getByTestId('analysis-modal');
    
    // Simulate the system calling onRequestClose (e.g., back button press, swipe gesture)
    await act(async () => {
      if (modal.props.onRequestClose) {
        modal.props.onRequestClose();
      }
    });

    expect(mockAlert.alert).toHaveBeenCalledWith(
      'Are you sure you want to exit?',
      'If you exit now, you might miss feedback from the remaining prompts.',
      [
        {
          text: 'Cancel',
          onPress: expect.any(Function),
          style: 'cancel',
        },
        {
          text: 'Ok',
          onPress: expect.any(Function),
        },
      ],
    );
  });

  it('calls onClose when exit is confirmed via onRequestClose', async () => {
    const mockAlert = require('react-native').Alert;
    const handleClose = jest.fn();
    const { getByTestId } = render(<AnalysisModal prompts={[]} visible={true} onClose={handleClose} />);
    
    const modal = getByTestId('analysis-modal');
    
    // Trigger onRequestClose
    await act(async () => {
      if (modal.props.onRequestClose) {
        modal.props.onRequestClose();
      }
    });

    expect(mockAlert.alert).toHaveBeenCalled();
    
    // Get the confirm button from the alert and press it
    const alertCall = mockAlert.alert.mock.calls[0];
    const confirmButton = alertCall[2].find((button: any) => button.text === 'Ok');

    await act(async () => {
      confirmButton.onPress();
    });

    expect(handleClose).toHaveBeenCalled();
  });

  it('does not call onClose when exit is cancelled via onRequestClose', async () => {
    const mockAlert = require('react-native').Alert;
    const handleClose = jest.fn();
    const { getByTestId } = render(<AnalysisModal prompts={[]} visible={true} onClose={handleClose} />);
    
    const modal = getByTestId('analysis-modal');
    
    // Trigger onRequestClose
    await act(async () => {
      if (modal.props.onRequestClose) {
        modal.props.onRequestClose();
      }
    });

    expect(mockAlert.alert).toHaveBeenCalled();
    
    // Get the cancel button from the alert and press it
    const alertCall = mockAlert.alert.mock.calls[0];
    const cancelButton = alertCall[2].find((button: any) => button.text === 'Cancel');

    await act(async () => {
      cancelButton.onPress();
    });

    expect(handleClose).not.toHaveBeenCalled();
  });
});
