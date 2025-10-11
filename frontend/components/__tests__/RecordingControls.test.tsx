import { act, fireEvent, render } from '@testing-library/react-native';
import React from 'react';
import RecordingControls from '../RecordingControls';

// Mock vector icons to avoid act() state warnings
jest.mock('@expo/vector-icons', () => ({
  MaterialIcons: ({ name }: { name: string }) => <>{name}</>,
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

// --- Expo AV mock ---
jest.mock('expo-av', () => ({
  Audio: {
    Sound: {
      createAsync: jest.fn(() =>
        Promise.resolve({ sound: { playAsync: jest.fn(), unloadAsync: jest.fn(), stopAsync: jest.fn() } }),
      ),
    },
    setAudioModeAsync: jest.fn(),
    requestPermissionsAsync: jest.fn(() => Promise.resolve({ granted: true })),
  },
}));

beforeAll(() => {
  jest.spyOn(console, 'error').mockImplementation((message, ...args) => {
    if (typeof message === 'string' && message.includes('not wrapped in act')) return;
    console.error(message, ...args);
  });
});

afterAll(() => {
  (console.error as jest.Mock).mockRestore();
});

describe('RecordingControls', () => {
  const mockRecorder = {
    prepareToRecordAsync: jest.fn(),
    record: jest.fn(),
    stop: jest.fn(),
    uri: 'file:///mock.wav',
  };
  const mockRecorderState = { isRecording: false };
  const setRecordingUri = jest.fn();
  const setRecordingCompleted = jest.fn();
  const onAnalyse = jest.fn();

  it('renders record, play, and feedback buttons', () => {
    const { getByText } = render(
      <RecordingControls
        recorder={mockRecorder}
        recorderState={mockRecorderState}
        recordingUri={null}
        setRecordingUri={setRecordingUri}
        recordingCompleted={false}
        setRecordingCompleted={setRecordingCompleted}
        onAnalyse={onAnalyse}
      />,
    );
    expect(getByText('Record')).toBeTruthy();
    expect(getByText('Play')).toBeTruthy();
    expect(getByText('Get Feedback')).toBeTruthy();
  });

  it('renders record button when component is rendered', () => {
    // Basic visibility check: record button is available
    const { getByTestId } = render(
      <RecordingControls
        recorder={mockRecorder}
        recorderState={mockRecorderState}
        recordingUri={null}
        setRecordingUri={setRecordingUri}
        recordingCompleted={false}
        setRecordingCompleted={setRecordingCompleted}
        onAnalyse={onAnalyse}
      />,
    );
    expect(getByTestId('record-button')).toBeTruthy();
  });

  it('calls onAnalyse when Get Feedback is pressed', () => {
    const { getByText } = render(
      <RecordingControls
        recorder={mockRecorder}
        recorderState={mockRecorderState}
        recordingUri={'file:///mock.wav'}
        setRecordingUri={setRecordingUri}
        recordingCompleted={true}
        setRecordingCompleted={setRecordingCompleted}
        onAnalyse={onAnalyse}
      />,
    );
    fireEvent.press(getByText('Get Feedback'));
    expect(onAnalyse).toHaveBeenCalled();
  });

  it('records, stops, and confirms audio for analysis', async () => {
    // Test the full recording workflow: start recording, stop, then trigger analysis
    const { getByTestId, getByText, rerender } = render(
      <RecordingControls
        recorder={mockRecorder}
        recorderState={mockRecorderState}
        recordingUri={null}
        setRecordingUri={setRecordingUri}
        recordingCompleted={false}
        setRecordingCompleted={setRecordingCompleted}
        onAnalyse={onAnalyse}
      />,
    );
    const mockedAudio = require('expo-audio');

    // Start recording
    await act(async () => {
      fireEvent.press(getByTestId('record-button'));
    });

    // Simulate recording state change
    mockedAudio.__setIsRecording(true);
    const updatedRecorderState = { isRecording: true };

    // Rerender with recording state
    rerender(
      <RecordingControls
        recorder={mockRecorder}
        recorderState={updatedRecorderState}
        recordingUri={null}
        setRecordingUri={setRecordingUri}
        recordingCompleted={false}
        setRecordingCompleted={setRecordingCompleted}
        onAnalyse={onAnalyse}
      />,
    );

    // Stop recording
    await act(async () => {
      fireEvent.press(getByText(/Stop/i));
    });

    // Rerender with completed recording
    rerender(
      <RecordingControls
        recorder={mockRecorder}
        recorderState={{ isRecording: false }}
        recordingUri="file:///mock.wav"
        setRecordingUri={setRecordingUri}
        recordingCompleted={true}
        setRecordingCompleted={setRecordingCompleted}
        onAnalyse={onAnalyse}
      />,
    );

    // Trigger analysis
    await act(async () => {
      fireEvent.press(getByText(/Get Feedback/i));
    });

    expect(mockRecorder.record).toHaveBeenCalled();
    expect(mockRecorder.stop).toHaveBeenCalled();
    expect(onAnalyse).toHaveBeenCalled();
  });

  it('starting a new recording stops & unloads any playing sound (covers 73–75)', async () => {
  const recorder = {
    prepareToRecordAsync: jest.fn(),
    record: jest.fn(),
    stop: jest.fn(),
    uri: 'file:///mock.wav',
  };

  const { Audio } = require('expo-av');
  const createAsync = Audio.Sound.createAsync as jest.Mock;

  // Create a reusable fake sound object
  const fakeSound = {
    stopAsync: jest.fn(),
    unloadAsync: jest.fn(),
    playAsync: jest.fn(),
  };
  createAsync.mockResolvedValue({ sound: fakeSound });

  const { getByText, getByTestId, rerender } = render(
    <RecordingControls
      recorder={recorder}
      recorderState={{ isRecording: false }}
      recordingUri={'file:///mock.wav'}
      setRecordingUri={jest.fn()}
      recordingCompleted={true}
      setRecordingCompleted={jest.fn()}
      onAnalyse={jest.fn()}
    />,
  );

  // Play once so soundObj becomes non-null inside component
  await act(async () => {
    fireEvent.press(getByText('Play'));
  });

  // Rerender the same component so the hook keeps the same soundObj
  rerender(
    <RecordingControls
      recorder={recorder}
      recorderState={{ isRecording: false }}
      recordingUri={'file:///mock.wav'}
      setRecordingUri={jest.fn()}
      recordingCompleted={true}
      setRecordingCompleted={jest.fn()}
      onAnalyse={jest.fn()}
    />,
  );

  // Now press Record to trigger stopPlayback()
  await act(async () => {
    fireEvent.press(getByTestId('record-button'));
  });

  expect(fakeSound.stopAsync).toHaveBeenCalledTimes(1);
  expect(fakeSound.unloadAsync).toHaveBeenCalledTimes(1);
  expect(recorder.prepareToRecordAsync).toHaveBeenCalledTimes(1);
  expect(recorder.record).toHaveBeenCalledTimes(1);
});

});
