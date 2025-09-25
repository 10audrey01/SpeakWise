import { fireEvent, render } from '@testing-library/react-native';
import React from 'react';

import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import HomeScreen from '../index';

// Mock console.log and console.error to avoid error logs in tests
jest.spyOn(console, 'error').mockImplementation(() => {});
jest.spyOn(console, 'log').mockImplementation(() => {});

const mockCategoryName = 'Test Category';

// Mock Firebase modules to avoid ESM parsing errors
jest.mock('firebase/app', () => ({
  initializeApp: jest.fn(),
}));
// Place this at the top of your test file, before importing any code that uses Firebase
jest.mock('firebase/auth', () => ({
  getAuth: jest.fn(() => ({
    currentUser: { uid: 'mock-uid', email: 'test@example.com' },
  })),
  onAuthStateChanged: jest.fn((auth, callback) => {
    callback({ uid: 'mock-uid', email: 'test@example.com' }); // immediately call callback with a mock user
    return jest.fn(); // unsubscribe function
  }),
}));
jest.mock('firebase/firestore', () => ({
  getFirestore: jest.fn(),
  collection: jest.fn(),
  doc: jest.fn(),
  addDoc: jest.fn(),
  serverTimestamp: jest.fn(),
}));
jest.mock('firebase/storage', () => ({
  getStorage: jest.fn(),
}));

// Mock the usePrompts hook
jest.mock('@/hooks/usePrompts', () => ({
  __esModule: true,
  default: jest.fn(() => ({
    promptData: [
      {
        name: mockCategoryName,
        prompts: ['Test prompt 1', 'Test prompt 2'],
      },
    ],
    loading: false,
    error: null,
    refetch: jest.fn(),
  })),
}));

const Tab = createBottomTabNavigator();

// Mock expo-av
jest.mock('expo-av', () => ({
  Audio: {
    Sound: {
      createAsync: jest.fn(() =>
        Promise.resolve({
          sound: { playAsync: jest.fn(), unloadAsync: jest.fn(), stopAsync: jest.fn() },
        }),
      ),
    },
    setAudioModeAsync: jest.fn(),
  },
}));

// Mock expo-audio
jest.mock('expo-audio', () => ({
  __esModule: true,
  useAudioRecorder: jest.fn(() => ({
    prepareToRecordAsync: jest.fn(),
    record: jest.fn(),
    stop: jest.fn(),
    uri: 'file:///mock.wav',
  })),
  useAudioRecorderState: jest.fn(() => ({
    isRecording: false,
    isPrepared: true,
    isRecordingAvailable: true,
    recordingDuration: 1000,
  })),
  AudioModule: { requestRecordingPermissionsAsync: jest.fn(() => Promise.resolve({ granted: true })) },
  setAudioModeAsync: jest.fn(),
  RecordingPresets: { HIGH_QUALITY: {} },
}));

describe('HomeScreen', () => {

  beforeEach(() => {
    // Reset all mocks before each test
    jest.clearAllMocks();
  });

  it('renders category button', () => {
    const { getByText } = render(
      <NavigationContainer>
        <Tab.Navigator>
          <Tab.Screen name="Test" component={HomeScreen} />
        </Tab.Navigator>
      </NavigationContainer>,
    );
    expect(getByText(new RegExp(mockCategoryName, 'i'))).toBeTruthy();
  });

  it('opens modal when category button is pressed', () => {
    const { getByText, queryByTestId } = render(
      <NavigationContainer>
        <Tab.Navigator>
          <Tab.Screen name="Test" component={HomeScreen} />
        </Tab.Navigator>
      </NavigationContainer>,
    );
    expect(queryByTestId('analysis-modal')).toBeNull();
    fireEvent.press(getByText(new RegExp(mockCategoryName, 'i')));
    expect(queryByTestId('analysis-modal')).toBeTruthy();
  });

  it('shows loading indicator when fetching prompts', () => {
    // Override the mock for this specific test
    const usePrompts = require('@/hooks/usePrompts').default;
    usePrompts.mockReturnValue({
      promptData: null,
      loading: true,
      error: null,
      refetch: jest.fn(),
    });

    const { getByText, queryByTestId } = render(
      <NavigationContainer>
        <Tab.Navigator>
          <Tab.Screen name="Test" component={HomeScreen} />
        </Tab.Navigator>
      </NavigationContainer>,
    );
    
    expect(getByText(/Loading prompt categories.../i)).toBeTruthy();
    expect(queryByTestId('activity-indicator')).toBeTruthy();
  });
});
