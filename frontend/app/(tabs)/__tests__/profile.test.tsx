import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { GoogleAuthProvider, onAuthStateChanged, signInWithCredential, signOut } from 'firebase/auth';
import { Alert } from 'react-native';
import { auth } from '../../../config/firebaseConfig';
import ProfileScreen from '../profile';

// Mock dependencies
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
  GoogleAuthProvider: {
    credential: jest.fn(),
  },
}));

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: jest.fn(() => ({
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  })),
}));

jest.mock('../../../config/firebaseConfig', () => ({
  auth: {
    currentUser: null,
  },
}));

// Mock Alert
jest.spyOn(Alert, 'alert');

// Mock console.log and console.error to avoid error logs in tests
jest.spyOn(console, 'error').mockImplementation(() => {});
jest.spyOn(console, 'log').mockImplementation(() => {});

describe('ProfileScreen', () => {
  const mockOnAuthStateChanged = onAuthStateChanged as jest.Mock;
  const mockSignInWithCredential = signInWithCredential as jest.Mock;
  const mockSignOut = signOut as jest.Mock;
  const mockGoogleSignin = GoogleSignin as jest.Mocked<typeof GoogleSignin>;
  const mockGoogleCredential = GoogleAuthProvider.credential as jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders sign-in screen when user is not logged in', async () => {
    mockOnAuthStateChanged.mockImplementation((auth, callback) => {
      callback(null);
      return jest.fn();
    });

    render(<ProfileScreen />);

    expect(screen.getByText('Welcome!')).toBeTruthy();
    expect(screen.getByText(/Improve your speech with SpeakWise./)).toBeTruthy();
    expect(screen.getByText('Continue with Google')).toBeTruthy();
    expect(screen.queryByText('Log Out')).toBeNull();
  });

  it('renders profile screen when user is logged in', async () => {
    const mockUser = {
      displayName: 'Test User',
      email: 'test@example.com',
      photoURL: 'https://example.com/photo.jpg',
    };

    mockOnAuthStateChanged.mockImplementation((auth, callback) => {
      callback(mockUser);
      return jest.fn();
    });

    (auth as any).currentUser = mockUser;

    render(<ProfileScreen />);

    await waitFor(() => {
      expect(screen.getByText('Test User')).toBeTruthy();
      expect(screen.getByText('test@example.com')).toBeTruthy();
      expect(screen.getByText('Log Out')).toBeTruthy();
      expect(screen.getByText('Settings and Preferences')).toBeTruthy();
      expect(screen.getByText('View Tutorial')).toBeTruthy();
      expect(screen.queryByText('Continue with Google')).toBeNull();
    });
  });

  it('handles Google sign-in flow correctly', async () => {
    mockOnAuthStateChanged.mockImplementation((auth, callback) => {
      callback(null);
      return jest.fn();
    });

    // Mock GoogleSignin.signIn response to match the provided User type
    mockGoogleSignin.hasPlayServices.mockResolvedValue(true);
    mockGoogleSignin.signIn.mockResolvedValue({
      type: 'success',
      data: {
        idToken: 'mock-id-token',
        user: {
          id: '123',
          email: 'test@example.com',
          name: 'Test User',
          photo: 'https://example.com/photo.jpg',
          givenName: 'Test',
          familyName: 'User',
        },
        scopes: [],
        serverAuthCode: null,
      },
    });
    mockGoogleCredential.mockReturnValue('mock-credential');
    mockSignInWithCredential.mockResolvedValue({ user: { uid: '123' } });

    render(<ProfileScreen />);

    const googleButton = screen.getByText('Continue with Google');
    fireEvent.press(googleButton);

    await waitFor(() => {
      expect(mockGoogleSignin.hasPlayServices).toHaveBeenCalledWith({ showPlayServicesUpdateDialog: true });
      expect(mockGoogleSignin.signIn).toHaveBeenCalled();
      expect(mockGoogleCredential).toHaveBeenCalledWith('mock-id-token');
      expect(mockSignInWithCredential).toHaveBeenCalledWith(auth, 'mock-credential');
    });
  });

  it('shows error alert on Google sign-in failure', async () => {
    mockOnAuthStateChanged.mockImplementation((auth, callback) => {
      callback(null);
      return jest.fn();
    });

    mockGoogleSignin.hasPlayServices.mockResolvedValue(true);
    mockGoogleSignin.signIn.mockRejectedValue(new Error('Sign-in failed'));

    render(<ProfileScreen />);

    const googleButton = screen.getByText('Continue with Google');
    fireEvent.press(googleButton);

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith('Error', 'Failed to sign in with Google. Please try again.');
    });
  });

  it('handles logout flow correctly', async () => {
    const mockUser = {
      displayName: 'Test User',
      email: 'test@example.com',
      photoURL: 'https://example.com/photo.jpg',
    };

    mockOnAuthStateChanged.mockImplementation((auth, callback) => {
      callback(mockUser);
      return jest.fn();
    });

    (auth as any).currentUser = mockUser;
    mockGoogleSignin.signOut.mockResolvedValue(null);
    mockSignOut.mockResolvedValue(undefined);

    render(<ProfileScreen />);

    const logoutButton = screen.getByText('Log Out');
    fireEvent.press(logoutButton);

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith(
        'Confirm Logout',
        'Are you sure you want to log out? You must be signed in to use the app.',
        expect.arrayContaining([
          expect.objectContaining({ text: 'Cancel', style: 'cancel' }),
          expect.objectContaining({ text: 'Log Out', style: 'destructive' }),
        ]),
      );
    });

    // Simulate pressing "Log Out" in the alert
    const alertButtons = (Alert.alert as jest.Mock).mock.calls[0][2];
    const logoutAction = alertButtons.find((btn: any) => btn.text === 'Log Out').onPress;
    await logoutAction();

    await waitFor(() => {
      expect(mockGoogleSignin.signOut).toHaveBeenCalled();
      expect(mockSignOut).toHaveBeenCalled();
      expect(Alert.alert).toHaveBeenCalledWith('Success', 'You have been logged out');
    });
  });

  it('shows error alert on logout failure', async () => {
    const mockUser = {
      displayName: 'Test User',
      email: 'test@example.com',
      photoURL: 'https://example.com/photo.jpg',
    };

    mockOnAuthStateChanged.mockImplementation((auth, callback) => {
      callback(mockUser);
      return jest.fn();
    });

    (auth as any).currentUser = mockUser;
    mockGoogleSignin.signOut.mockRejectedValue(new Error('Logout failed'));

    render(<ProfileScreen />);

    const logoutButton = screen.getByText('Log Out');
    fireEvent.press(logoutButton);

    const alertButtons = (Alert.alert as jest.Mock).mock.calls[0][2];
    const logoutAction = alertButtons.find((btn: any) => btn.text === 'Log Out').onPress;
    await logoutAction();

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith('Error', 'Failed to log out. Please try again.');
    });
  });
});
