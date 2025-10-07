import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import HomeScreen from '../index';

// ───────── Core app state mocks (before rendering) ─────────
jest.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({ user: { uid: 'mock-uid', email: 'test@example.com' }, isLoading: false }),
}));
jest.mock('@/utils/OnboardingStorage', () => ({
  getHasSeenOnboarding: jest.fn(async () => true),
  setHasSeenOnboarding: jest.fn(async () => undefined),
}));
jest.mock(
  '@react-native-async-storage/async-storage',
  () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('react-native-safe-area-context', () => {
  const actual = jest.requireActual('react-native-safe-area-context');
  const { View } = jest.requireActual('react-native');
  return { ...actual, useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }), SafeAreaView: View };
});
jest.mock('@/components/OnboardingTutorial', () => () => null);

// Firebase + Expo stubs (quiet)
jest.mock('firebase/app', () => ({ initializeApp: jest.fn() }));
jest.mock('firebase/auth', () => ({
  getAuth: jest.fn(() => ({ currentUser: { uid: 'mock-uid', email: 'test@example.com' } })),
  initializeAuth: jest.fn(() => ({ currentUser: { uid: 'mock-uid', email: 'test@example.com' } })),
  getReactNativePersistence: jest.fn((storage) => storage),
  onAuthStateChanged: jest.fn(() => jest.fn()),
}));
jest.mock('firebase/firestore', () => ({
  getFirestore: jest.fn(),
  collection: jest.fn(),
  doc: jest.fn(),
  addDoc: jest.fn(),
  serverTimestamp: jest.fn(),
}));
jest.mock('firebase/storage', () => ({ getStorage: jest.fn() }));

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

// Prompts hook → default: loaded with one category
const mockCategoryName = 'Test Category';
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

// Quiet logs
jest.spyOn(console, 'error').mockImplementation(() => {});
jest.spyOn(console, 'log').mockImplementation(() => {});

const Tab = createBottomTabNavigator();

describe('HomeScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders category button', async () => {
    const { findByText } = render(
      <NavigationContainer>
        <Tab.Navigator>
          <Tab.Screen name="Test" component={HomeScreen} />
        </Tab.Navigator>
      </NavigationContainer>,
    );

    // Wait for onboarding effect to complete and main content to mount
    // (Header text is static in HomeScreen normal state)
    await findByText(/Choose a category to start practising/i);

    const categoryBtn = await findByText(new RegExp(mockCategoryName, 'i'));
    expect(categoryBtn).toBeTruthy();
  });

  it('opens modal when category button is pressed', async () => {
    const { findByText, queryByTestId } = render(
      <NavigationContainer>
        <Tab.Navigator>
          <Tab.Screen name="Test" component={HomeScreen} />
        </Tab.Navigator>
      </NavigationContainer>,
    );

    await findByText(/Choose a category to start practising/i);

    const categoryBtn = await findByText(new RegExp(mockCategoryName, 'i'));
    expect(queryByTestId('analysis-modal')).toBeNull();

    fireEvent.press(categoryBtn);

    // AnalysisModal in real component sets testID="analysis-modal" (your modal tests passed)
    expect(queryByTestId('analysis-modal')).toBeTruthy();
  });

  it('shows loading indicator when fetching prompts', async () => {
    // Override the hook to simulate prompts loading after onboarding resolves
    const usePrompts = require('@/hooks/usePrompts').default as jest.Mock;
    usePrompts.mockReturnValue({
      promptData: null,
      loading: true,
      error: null,
      refetch: jest.fn(),
    });

    const { findByText, findByTestId } = render(
      <NavigationContainer>
        <Tab.Navigator>
          <Tab.Screen name="Test" component={HomeScreen} />
        </Tab.Navigator>
      </NavigationContainer>,
    );

    await findByText(/Choose a category to start practising/i);

    expect(await findByText(/Loading prompt categories\.\.\./i)).toBeTruthy();
    expect(await findByTestId('activity-indicator')).toBeTruthy();
  });
});
