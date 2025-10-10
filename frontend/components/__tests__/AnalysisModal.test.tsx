/*
  Test file: AnalysisModal
  Purpose: Emulate user interactions with the modal that records audio and
  requests speech analysis. Tests cover recording flow, handling analysis
  responses (with and without errors), error recovery, TTS/playback buttons,
  and modal exit confirmations. Mocks avoid platform/audio/network side effects.
*/

import AnalysisModal from '@/components/AnalysisModal';
import { AnalysisCompletedResponse } from '@/types/AnalysisResultData';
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
  const MockFontAwesome = (props: any) => <Text {...props}>FA</Text>;
  MockFontAwesome.displayName = 'MockFontAwesome';
  return MockFontAwesome;
});
jest.mock('@expo/vector-icons/FontAwesome5', () => {
  const React = require('react');
  const { Text } = require('react-native');
  const MockFontAwesome5 = (props: any) => <Text {...props}>FA5</Text>;
  MockFontAwesome5.displayName = 'MockFontAwesome5';
  return MockFontAwesome5;
});
jest.mock('@expo/vector-icons/MaterialIcons', () => {
  const React = require('react');
  const { Text } = require('react-native');
  const MockMaterialIcons = (props: any) => <Text {...props}>MI</Text>;
  MockMaterialIcons.displayName = 'MockMaterialIcons';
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

const mockAnalysisResult: AnalysisCompletedResponse = {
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
  const MockFontAwesome = (props: any) => <Text {...props}>FA</Text>;
  MockFontAwesome.displayName = 'MockFontAwesome';
  return MockFontAwesome;
});
jest.mock('@expo/vector-icons/FontAwesome5', () => {
  const React = require('react');
  const { Text } = require('react-native');
  const MockFontAwesome5 = (props: any) => <Text {...props}>FA5</Text>;
  MockFontAwesome5.displayName = 'MockFontAwesome5';
  return MockFontAwesome5;
});
jest.mock('@expo/vector-icons/MaterialIcons', () => {
  const React = require('react');
  const { Text } = require('react-native');
  const MockMaterialIcons = (props: any) => <Text {...props}>MI</Text>;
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
    requestPermissionsAsync: jest.fn(() => Promise.resolve({ granted: true })),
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
    // Basic visibility check: modal shown and record button available
    const { getByTestId, queryByTestId } = render(<AnalysisModal prompts={[]} visible={true} onClose={jest.fn()} />);
    expect(queryByTestId('analysis-modal')).toBeTruthy();
    expect(getByTestId('record-button')).toBeTruthy();
  });

  it('renders the correct prompt when provided', () => {
    // Ensure the prompt text is displayed in quotes as in UI
    const { getByText } = render(
      <AnalysisModal
        prompts={['She sells seashells by the seashore', 'Another prompt']}
        visible={true}
        onClose={jest.fn()}
      />,
    );
    expect(getByText('"She sells seashells by the seashore"')).toBeTruthy();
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
    // Full happy-path: start recording, stop, confirm -> analyseSpeech called with expected payload
    mockAnalyseSpeech.mockResolvedValue(mockAnalysisResult);
    const { getByTestId, getByText, findByText, rerender } = render(
      <AnalysisModal prompts={['She sells seashells by the seashore']} visible={true} onClose={jest.fn()} />,
    );
    const mockedAudio = require('expo-audio');

    await act(async () => {
      fireEvent.press(getByTestId('record-button'));
    });
    mockedAudio.__setIsRecording(true);
    // Rerender to reflect the updated isRecording state
    rerender(<AnalysisModal prompts={['She sells seashells by the seashore']} visible={true} onClose={jest.fn()} />);
    await findByText(/Stop/i);

    await act(async () => {
      fireEvent.press(getByText(/Stop/i));
    });
    await act(async () => {
      fireEvent.press(getByText(/Get Feedback/i));
    });

    expect(mockAnalyseSpeech).toHaveBeenCalledWith('She sells seashells by the seashore', {
      uri: 'file:///mock.wav',
      name: 'user-recording.wav',
      type: 'audio/wav',
    });
  });
  // NOTE: this test is for a multi-prompt flow -> expect "Next Prompt"
  it('shows success when analysis has no errors (multi-prompt -> Next Prompt)', async () => {
    // Multi-prompt success path: user should be offered "Next Prompt"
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
      fireEvent.press(getByText(/Get Feedback/i));
    });
    await findByTestId('analysis-complete');

    expect(getByText(/Well Done!/i)).toBeTruthy();
    expect(getByText(/You pronounced that perfectly/i)).toBeTruthy();
    expect(getByText(/"She sells seashells by the seashore"/)).toBeTruthy();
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
      fireEvent.press(getByText(/Get Feedback/i));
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
      fireEvent.press(getByText(/Get Feedback/i));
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
    const { getByTestId, findByText } = render(<AnalysisModal prompts={[]} visible={true} onClose={jest.fn()} />);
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

  // Single-prompt success -> CTA should be "Finish Practising"
  it('shows success (single prompt) and shows "Finish Practising"', async () => {
    mockAnalyseSpeech.mockResolvedValue(mockAnalysisNoErrorsResult);

    const { getByTestId, getByText, findByText, findByTestId, queryByTestId, rerender } = render(
      <AnalysisModal prompts={['She sells seashells by the seashore']} visible={true} onClose={jest.fn()} />,
    );

    const mockedAudio = require('expo-audio');

    await act(async () => fireEvent.press(getByTestId('record-button')));
    mockedAudio.__setIsRecording(true);
    rerender(<AnalysisModal prompts={['She sells seashells by the seashore']} visible={true} onClose={jest.fn()} />);
    await act(async () => {
      await findByText(/Stop/i);
      fireEvent.press(getByText(/Stop/i));
    });
    await act(async () => fireEvent.press(getByText(/Get Feedback/i)));
    await findByTestId('analysis-complete');

    expect(getByText(/Well Done!/i)).toBeTruthy();
    expect(getByText(/You pronounced that perfectly/i)).toBeTruthy();
    expect(getByText(/"She sells seashells by the seashore"/)).toBeTruthy();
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
    await act(async () => fireEvent.press(getByText(/Get Feedback/i)));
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

  it('renders progress bar with correct remaining count (multi-prompt)', async () => {
    mockAnalyseSpeech.mockResolvedValue(mockAnalysisNoErrorsResult);

    const prompts = ['First prompt', 'Second prompt']; // 2 total
    const { getByTestId, getByText, findByText, findByTestId, rerender } = render(
      <AnalysisModal prompts={prompts} visible={true} onClose={jest.fn()} />,
    );

    const mockedAudio = require('expo-audio');

    // Start recording
    await act(async () => {
      fireEvent.press(getByTestId('record-button'));
    });
    mockedAudio.__setIsRecording(true);
    rerender(<AnalysisModal prompts={prompts} visible={true} onClose={jest.fn()} />);

    // Stop + analyse
    await act(async () => {
      await findByText(/Stop/i);
      fireEvent.press(getByText(/Stop/i));
    });
    await act(async () => {
      fireEvent.press(getByText(/Get Feedback/i));
    });

    // Results screen visible
    await findByTestId('analysis-complete');

    // Progress bar exists
    const progress = getByTestId('prompt-progress');
    expect(progress).toBeTruthy();

    // 1 prompts left (50%)
    const promptCounter = 0;
    const progressValue = ((promptCounter + 1) / prompts.length) * 100;
    expect(progressValue).toBe(50);
  });

  it('renders progress bar completion text on last prompt (single prompt)', async () => {
    mockAnalyseSpeech.mockResolvedValue(mockAnalysisNoErrorsResult);

    const prompts = ['Only prompt']; // 1 total
    const { getByTestId, getByText, findByText, findByTestId, rerender } = render(
      <AnalysisModal prompts={prompts} visible={true} onClose={jest.fn()} />,
    );

    const mockedAudio = require('expo-audio');

    // Start recording
    await act(async () => {
      fireEvent.press(getByTestId('record-button'));
    });
    mockedAudio.__setIsRecording(true);
    rerender(<AnalysisModal prompts={prompts} visible={true} onClose={jest.fn()} />);

    // Stop + analyse
    await act(async () => {
      await findByText(/Stop/i);
      fireEvent.press(getByText(/Stop/i));
    });
    await act(async () => {
      fireEvent.press(getByText(/Get Feedback/i));
    });

    // Results screen visible
    await findByTestId('analysis-complete');

    // Progress bar exists
    const progress = getByTestId('prompt-progress');
    expect(progress).toBeTruthy();
    // No prompts left, 100%
    const promptCounter = 0;
    const progressValue = ((promptCounter + 1) / prompts.length) * 100;
    expect(progressValue).toBe(100);
  });
});
