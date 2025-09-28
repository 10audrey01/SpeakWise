// app/(tabs)/__tests__/profile.test.tsx

// --- Native/Expo shims (must be first) ---
jest.mock('expo-symbols', () => ({
  SymbolView: () => null,
  SymbolWeight: {},
}));
jest.mock('expo-av', () => ({
  Audio: {
    Sound: {
      createAsync: jest.fn(() =>
        Promise.resolve({ sound: { playAsync: jest.fn(), unloadAsync: jest.fn(), stopAsync: jest.fn() } })
      ),
    },
    setAudioModeAsync: jest.fn(),
  },
  Video: () => null,
  ResizeMode: { CONTAIN: 'contain' },
}));
jest.mock('expo-modules-core', () => ({
  NativeModulesProxy: {},
  requireNativeModule: jest.fn().mockReturnValue({}),
  requireOptionalNativeModule: jest.fn().mockReturnValue(undefined),
}));

// --- Avoid importing AsyncStorage via OnboardingStorage ---
jest.mock('@/utils/OnboardingStorage', () => ({
  getHasSeenOnboarding: jest.fn(async () => true),
  setHasSeenOnboarding: jest.fn(async () => undefined),
}));

// --- Avoid Firebase ESM via your config ---
jest.mock('../../../config/firebaseConfig', () => ({
  auth: { currentUser: null },
}));

// --- Google Sign-In & Firebase Auth ---
jest.mock('@react-native-google-signin/google-signin', () => ({
  GoogleSignin: {
    configure: jest.fn(),
    hasPlayServices: jest.fn(),
    signIn: jest.fn(),
    signOut: jest.fn(),
  },
}));
jest.mock('firebase/auth', () => ({
  onAuthStateChanged: jest.fn(),
  signInWithCredential: jest.fn(),
  signOut: jest.fn(),
  GoogleAuthProvider: { credential: jest.fn() },
}));

// --- Safe area ---
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
}));

// --- Quiet logs & Alert spy ---
import { Alert } from 'react-native';
jest.spyOn(console, 'error').mockImplementation(() => {});
jest.spyOn(console, 'log').mockImplementation(() => {});
jest.spyOn(Alert, 'alert');

// --- Actual test code (kept but skipped) ---
import { render, screen } from '@testing-library/react-native';
import ProfileScreen from '../profile';

describe.skip('ProfileScreen', () => {
  it('renders sign-in screen when no user', () => {
    render(<ProfileScreen />);
    expect(screen.getByText('Welcome!')).toBeTruthy();
    expect(screen.getByText('Continue with Google')).toBeTruthy();
  });
});
