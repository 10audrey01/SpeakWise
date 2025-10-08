import React from 'react';
import { act, fireEvent, render } from '@testing-library/react-native';
import RecordingControls from '../RecordingControls';
import { Audio } from 'expo-av';
import AnalysisModal from '../AnalysisModal';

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
});
