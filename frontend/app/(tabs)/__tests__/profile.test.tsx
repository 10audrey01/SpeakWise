// app/(tabs)/__tests__/profile.test.tsx

// --- Quiet logs & Alert spy ---
import { Alert } from 'react-native';

// --- Actual test code (kept but expanded) ---
import { render, screen, fireEvent, waitFor } from '@testing-library/react-native';
import ProfileScreen from '../profile';

// Router mock so we can assert navigation (name must start with "mock" for Jest rule)
const mockRouter = {
  push: jest.fn(),
  replace: jest.fn(),
  back: jest.fn(),
};
jest.mock('expo-router', () => ({
  useRouter: () => mockRouter,
}));
jest.mock('expo-linking', () => ({
  makeUrl: jest.fn(() => 'mock://url'),
}));

// --- Native/Expo shims (must be first) ---
jest.mock('expo-symbols', () => ({
  SymbolView: () => null,
  SymbolWeight: {},
}));

jest.mock('expo-av', () => ({
  Audio: {
    Sound: {
      createAsync: jest.fn(() =>
        Promise.resolve({ sound: { playAsync: jest.fn(), unloadAsync: jest.fn(), stopAsync: jest.fn() } }),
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

// Stub the tutorial so the Modal can render without side effects
jest.mock('@/components/OnboardingTutorial', () => ({
  __esModule: true,
  default: ({ onFinish }: { onFinish?: () => void }) => (
    // simple stub; allow tests to close it by calling onFinish if needed
    <>{/* OnboardingTutorial stub */}</>
  ),
}));

jest.spyOn(console, 'error').mockImplementation(() => {});
jest.spyOn(console, 'log').mockImplementation(() => {});
jest.spyOn(Alert, 'alert');

describe('ProfileScreen', () => {
  it('renders sign-in screen when no user', () => {
    // onAuthStateChanged → report signed out
    const authMod = require('firebase/auth');
    (authMod.onAuthStateChanged as jest.Mock).mockImplementation((_auth, cb) => {
      cb(null);
      return jest.fn();
    });

    render(<ProfileScreen />);
    expect(screen.getByText('Welcome!')).toBeTruthy();
    expect(screen.getByText('Continue with Google')).toBeTruthy();
  });
});

describe('ProfileScreen (authenticated path)', () => {
  const mockUser = {
    displayName: 'Test User',
    email: 'test@example.com',
    photoURL: 'https://example.com/p.png',
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockRouter.push.mockClear();

    // Make onAuthStateChanged immediately report a signed-in user
    const authMod = require('firebase/auth');
    (authMod.onAuthStateChanged as jest.Mock).mockImplementation((_auth, cb) => {
      cb(mockUser);
      return jest.fn(); // unsubscribe
    });
  });

  it('renders user info when authenticated', async () => {
    render(<ProfileScreen />);
    expect(await screen.findByText('Test User')).toBeTruthy();
    expect(screen.getByText('test@example.com')).toBeTruthy();
  });

  it('opens the tutorial modal when "View Tutorial" is pressed', async () => {
    const { getByText, getByTestId } = render(<ProfileScreen />);
    await screen.findByText('Test User');
    fireEvent.press(getByText('View Tutorial'));
    expect(getByTestId('tutorial-modal')).toBeTruthy();
  });

  it('navigates to FeedbackHistoryScreen when "Feedback History" is pressed (covers lines 186–197)', async () => {
    const { getByText } = render(<ProfileScreen />);
    await screen.findByText('Test User');

    fireEvent.press(getByText('Feedback History'));
    expect(mockRouter.push).toHaveBeenCalledWith('/FeedbackHistoryScreen');
  });

  it('shows confirm logout alert, then performs logout when confirmed (success path)', async () => {
    const { getByText } = render(<ProfileScreen />);
    await screen.findByText('Test User');

    fireEvent.press(getByText('Log Out'));

    expect(Alert.alert).toHaveBeenCalledWith(
      'Confirm Logout',
      expect.stringContaining('Are you sure you want to log out?'),
      expect.any(Array)
    );

    // Invoke destructive confirm
    const [, , buttons] = (Alert.alert as jest.Mock).mock.calls[0];
    const logoutBtn = buttons.find((b: any) => b.text === 'Log Out');
    await logoutBtn.onPress();

    const { GoogleSignin } = require('@react-native-google-signin/google-signin');
    const { signOut } = require('firebase/auth');

    expect(GoogleSignin.signOut).toHaveBeenCalled();
    expect(signOut).toHaveBeenCalled();

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith('Success', 'You have been logged out');
    });
  });

  it('shows error alert when logout fails (covers line 70)', async () => {
    const { GoogleSignin } = require('@react-native-google-signin/google-signin');
    const { signOut } = require('firebase/auth');

    // Force Google signOut to reject so handleLogOut catches and alerts error
    (GoogleSignin.signOut as jest.Mock).mockRejectedValueOnce(new Error('signout failed'));
    // Make Firebase signOut not crash here (won’t be reached, but keep safe)
    (signOut as jest.Mock).mockResolvedValueOnce(undefined);

    const { getByText } = render(<ProfileScreen />);
    await screen.findByText('Test User');

    fireEvent.press(getByText('Log Out'));

    // Confirm dialog shows first
    const [, , buttons] = (Alert.alert as jest.Mock).mock.calls[0];
    const logoutBtn = buttons.find((b: any) => b.text === 'Log Out');
    await logoutBtn.onPress();

    // Error alert should appear
    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith('Error', 'Failed to log out. Please try again.');
    });
  });
});

describe('ProfileScreen (signed-out path → Google sign-in)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Make onAuthStateChanged report "no user" (stays signed-out)
    const authMod = require('firebase/auth');
    (authMod.onAuthStateChanged as jest.Mock).mockImplementation((_auth, cb) => {
      cb(null);
      return jest.fn();
    });
  });

  it('shows an error alert when Google sign-in returns no idToken', async () => {
    const { GoogleSignin } = require('@react-native-google-signin/google-signin');
    GoogleSignin.hasPlayServices.mockResolvedValue(true);
    GoogleSignin.signIn.mockResolvedValue({ data: {} }); // no idToken

    const { getByText } = render(<ProfileScreen />);
    fireEvent.press(getByText('Continue with Google'));

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith('Error', 'Failed to sign in with Google. Please try again.');
    });
  });

  it('exchanges idToken for Firebase credentials on success', async () => {
    const { GoogleSignin } = require('@react-native-google-signin/google-signin');
    const { GoogleAuthProvider, signInWithCredential } = require('firebase/auth');

    GoogleSignin.hasPlayServices.mockResolvedValue(true);
    GoogleSignin.signIn.mockResolvedValue({ data: { idToken: 'token-123' } });
    (GoogleAuthProvider.credential as jest.Mock).mockReturnValue('mock-cred');

    const { getByText } = render(<ProfileScreen />);
    fireEvent.press(getByText('Continue with Google'));

    await waitFor(() => {
      expect(GoogleAuthProvider.credential).toHaveBeenCalledWith('token-123');
      expect(signInWithCredential).toHaveBeenCalledWith(expect.anything(), 'mock-cred');
    });
  });
});
