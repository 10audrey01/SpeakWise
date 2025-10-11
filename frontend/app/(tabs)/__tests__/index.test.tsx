// app/(tabs)/__tests__/index.test.tsx
import React from 'react';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import HomeScreen from '../index';

// ─────────────────────────── Global controllable mocks ───────────────────────────

// Auth by default: logged-in user
jest.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({ user: { uid: 'mock-uid', email: 'test@example.com' }, isLoading: false }),
}));

// Onboarding storage (we'll spy & override per test)
jest.mock('@/utils/OnboardingStorage', () => ({
  getHasSeenOnboarding: jest.fn(async () => true),
  setHasSeenOnboarding: jest.fn(async () => undefined),
}));

// Safe area
jest.mock('react-native-safe-area-context', () => {
  const actual = jest.requireActual('react-native-safe-area-context');
  const { View } = jest.requireActual('react-native');
  return { ...actual, useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }), SafeAreaView: View };
});

// AsyncStorage mock
jest.mock(
  '@react-native-async-storage/async-storage',
  () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

// Firebase + Expo stubs
jest.mock('firebase/app', () => ({ initializeApp: jest.fn() }));
jest.mock('firebase/auth', () => ({
  getAuth: jest.fn(() => ({ currentUser: { uid: 'mock-uid', email: 'test@example.com' } })),
  initializeAuth: jest.fn(() => ({ currentUser: { uid: 'mock-uid', email: 'test@example.com' } })),
  getReactNativePersistence: jest.fn((s) => s),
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
        Promise.resolve({ sound: { playAsync: jest.fn(), unloadAsync: jest.fn(), stopAsync: jest.fn() } }),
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

// Prompts hook → default: one category
const mockCategoryName = 'Test Category';
jest.mock('@/hooks/usePrompts', () => ({
  __esModule: true,
  default: jest.fn(() => ({
    promptData: [{ name: mockCategoryName, prompts: ['Test prompt 1', 'Test prompt 2'] }],
    loading: false,
    error: null,
    refetch: jest.fn(),
  })),
}));

// AnalysisModal → RN-friendly mock with close button
jest.mock('@/components/AnalysisModal', () => {
  const React = require('react');
  const { View, Text, Pressable } = require('react-native');
  const Mock = ({ visible, onClose }: any) =>
    visible ? (
      <View testID="analysis-modal">
        <Text>ModalOpen</Text>
        <Pressable testID="close-modal" onPress={onClose}>
          <Text>Close</Text>
        </Pressable>
      </View>
    ) : null;
  return { __esModule: true, default: Mock };
});

// OnboardingTutorial → controllable mock (can render a Finish button when asked)
jest.mock('@/components/OnboardingTutorial', () => {
  const React = require('react');
  const { View, Pressable, Text } = require('react-native');
  const state = { variant: 'null' as 'null' | 'finish' };
  const Mock = ({ onFinish }: any) =>
    state.variant === 'finish' ? (
      <View testID="onboarding-tutorial">
        <Pressable testID="finish-onboarding" onPress={onFinish}>
          <Text>Finish</Text>
        </Pressable>
      </View>
    ) : null;
  const __setOnboardingMockVariant = (v: 'null' | 'finish') => {
    state.variant = v;
  };
  return { __esModule: true, default: Mock, __setOnboardingMockVariant };
});

// Quiet logs
jest.spyOn(console, 'error').mockImplementation(() => {});
jest.spyOn(console, 'log').mockImplementation(() => {});

const Tab = createBottomTabNavigator();

// ───────────────────────────── Default-flow tests ─────────────────────────────
describe('HomeScreen (default flows)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // ensure tutorial is in "null" mode for the default tests
    const { __setOnboardingMockVariant } = require('@/components/OnboardingTutorial');
    __setOnboardingMockVariant('null');
  });

  it('renders category button', async () => {
    const { findByText } = render(
      <NavigationContainer>
        <Tab.Navigator>
          <Tab.Screen name="Test" component={HomeScreen} />
        </Tab.Navigator>
      </NavigationContainer>,
    );

    await findByText(/Choose a category to start practising/i);
    expect(await findByText(new RegExp(mockCategoryName, 'i'))).toBeTruthy();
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
    expect(queryByTestId('analysis-modal')).toBeTruthy();
  });

  it('shows loading indicator when fetching prompts', async () => {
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

// ───────────────────────── Extra branch coverage (>90%) ───────────────────────
describe('HomeScreen (extra branch coverage)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    const { __setOnboardingMockVariant } = require('@/components/OnboardingTutorial');
    __setOnboardingMockVariant('null');
  });

  it('skips onboarding for unauthenticated users and renders main UI (covers lines 47–51)', async () => {
    const authCtx = require('@/contexts/AuthContext');
    jest.spyOn(authCtx, 'useAuth').mockReturnValue({ user: null, isLoading: false });

    const storage = require('@/utils/OnboardingStorage');
    const getSpy = jest.spyOn(storage, 'getHasSeenOnboarding').mockResolvedValue(false);

    // keep prompts loaded
    const usePrompts = require('@/hooks/usePrompts').default as jest.Mock;
    usePrompts.mockReturnValue({
      promptData: [{ name: 'NoAuth Category', prompts: ['p1'] }],
      loading: false,
      error: null,
      refetch: jest.fn(),
    });

    const { findByText } = render(
      <NavigationContainer>
        <Tab.Navigator>
          <Tab.Screen name="Test" component={HomeScreen} />
        </Tab.Navigator>
      </NavigationContainer>,
    );

    await findByText(/Choose a category to start practising/i);
    // Since user is null, storage lookup should not be called
    expect(getSpy).not.toHaveBeenCalled();
  });

  it('closes AnalysisModal and resets state (covers lines 74–75)', async () => {
    const authCtx = require('@/contexts/AuthContext');
    jest.spyOn(authCtx, 'useAuth').mockReturnValue({ user: { uid: 'u1' }, isLoading: false });

    const catName = 'CloseModal Category';
    const usePrompts = require('@/hooks/usePrompts').default as jest.Mock;
    usePrompts.mockReturnValue({
      promptData: [{ name: catName, prompts: ['a', 'b'] }],
      loading: false,
      error: null,
      refetch: jest.fn(),
    });

    const { findByText, queryByTestId, findByTestId } = render(
      <NavigationContainer>
        <Tab.Navigator>
          <Tab.Screen name="Test" component={HomeScreen} />
        </Tab.Navigator>
      </NavigationContainer>,
    );

    await findByText(new RegExp(catName, 'i'));
    fireEvent.press(await findByText(new RegExp(catName, 'i')));

    expect(queryByTestId('analysis-modal')).toBeTruthy();

    fireEvent.press(await findByTestId('close-modal'));
    expect(queryByTestId('analysis-modal')).toBeNull();
  });

  it('completes onboarding → persists flag and hides modal (covers lines 101–104)', async () => {
    const authCtx = require('@/contexts/AuthContext');
    jest.spyOn(authCtx, 'useAuth').mockReturnValue({ user: { uid: 'mock-uid' }, isLoading: false });

    const storage = require('@/utils/OnboardingStorage');
    const getSpy = jest.spyOn(storage, 'getHasSeenOnboarding').mockResolvedValue(false);
    const setSpy = jest.spyOn(storage, 'setHasSeenOnboarding').mockResolvedValue(undefined);

    // prompts available after modal closes
    const usePrompts = require('@/hooks/usePrompts').default as jest.Mock;
    usePrompts.mockReturnValue({
      promptData: [{ name: 'Any', prompts: ['p'] }],
      loading: false,
      error: null,
      refetch: jest.fn(),
    });

    // Show the "Finish" button in the mocked tutorial
    const { __setOnboardingMockVariant } = require('@/components/OnboardingTutorial');
    __setOnboardingMockVariant('finish');

    const { findByTestId, queryByTestId } = render(
      <NavigationContainer>
        <Tab.Navigator>
          <Tab.Screen name="Test" component={HomeScreen} />
        </Tab.Navigator>
      </NavigationContainer>,
    );

    // Modal visible with finish button
    await findByTestId('onboarding-tutorial');
    fireEvent.press(await findByTestId('finish-onboarding'));

    await waitFor(() => {
      expect(setSpy).toHaveBeenCalledWith('mock-uid');
      expect(queryByTestId('onboarding-tutorial')).toBeNull();
    });

    // sanity: storage lookup did occur for logged-in path
    expect(getSpy).toHaveBeenCalled();
  });
});
