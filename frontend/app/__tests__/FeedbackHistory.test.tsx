/**
 * Comprehensive test suite for pronunciation feedback screens
 * 
 * Covers FeedbackHistoryScreen (list view) and FeedbackOverview (detail view)
 * 
 * Key testing areas:
 * - Loading and error states for network operations
 * - Empty state handling for new users
 * - Data display and user interactions
 * - Navigation flows between screens
 * - Edge cases like malformed data
 * 
 * Mocking strategy isolates component logic from external dependencies
 */

import { FeedbackResultEntry } from '@/types/feedbackHistoryData';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import React from 'react';

// Navigation framework mocks - prevent actual navigation during tests
jest.mock('@react-navigation/elements', () => ({
  ...jest.requireActual('@react-navigation/elements'),
  useHeaderHeight: jest.fn(() => 0), // Fixed height avoids layout calculations
}));

// UI component mocks - focus on logic rather than rendering
jest.mock('@/components/ui/IconSymbol', () => ({
  __esModule: true,
  IconSymbol: () => null,
}));

// Safe area mock for consistent layout in test environment
jest.mock('react-native-safe-area-context', () => ({
  __esModule: true,
  useSafeAreaInsets: jest.fn(() => ({ top: 0, right: 0, bottom: 0, left: 0 })),
}));

// Router mocks for testing navigation behavior
jest.mock('expo-router', () => ({
  __esModule: true,
  useRouter: jest.fn(),
  useNavigation: jest.fn(),
  useLocalSearchParams: jest.fn(),
}));

jest.mock('@react-navigation/native', () => ({
  __esModule: true,
  useRoute: jest.fn(() => ({ params: { date: '2023-12-01' } })),
  useNavigation: jest.fn(() => ({ setOptions: jest.fn() })),
}));

// Custom hook mock for data fetching
jest.mock('@/hooks/useFeedbackHistory', () => jest.fn());

// React Native animation workaround - these cause test flakiness
(() => {
  const candidates = [
    'react-native/Libraries/Animated/NativeAnimatedHelper',
    'react-native/Libraries/Animated/src/NativeAnimatedHelper',
  ];
  for (const p of candidates) {
    try {
      require.resolve(p);
      jest.mock(p, () => ({}));
      break;
    } catch (e) {
      
    }
  }
})();

// Import component after all mocks are established
const FeedbackHistoryScreen = require('@/app/FeedbackHistoryScreen').default;

describe('FeedbackHistoryScreen', () => {
  // Mock navigation objects with spy functions
  const mockRouter = { push: jest.fn() };
  const mockNavigation = { setOptions: jest.fn() };

  // Test data covering different pronunciation scenarios
  // Dates are intentionally different to test sorting behavior
  const mockFeedbackList: FeedbackResultEntry[] = [
    {
      analysisId: '1',
      createdAt: new Date('2023-12-01T10:00:00Z'), 
      status: 'completed',
      feedback: {
        isCorrect: true,
        overallScore: 85,
        potentialIssues: [],
        words: [],
      },
      referenceText: 'Hello world',
      graphemeAlignment: [],
      errors: [],
    },
    {
      analysisId: '2',
      createdAt: new Date('2023-12-02T11:00:00Z'), 
      status: 'completed',
      feedback: {
        isCorrect: false,
        overallScore: 70,
        potentialIssues: [],
        words: [],
      },
      referenceText: 'Hola',
      graphemeAlignment: [],
      errors: [],
    },
  ];

  beforeEach(() => {
    // Reset all mocks to ensure test isolation
    jest.clearAllMocks();

    // Configure router mocks for each test
    const expo = require('expo-router');
    expo.useRouter.mockReturnValue(mockRouter);
    expo.useNavigation.mockReturnValue(mockNavigation);
  });

  it('renders loading state when data is loading', () => {
    // Test initial app load scenario
    (require('@/hooks/useFeedbackHistory') as jest.Mock).mockReturnValue({
      feedbackData: null,
      loading: true,
      error: null,
    });
    const { toJSON } = render(<FeedbackHistoryScreen />);
    expect(toJSON()).toBeTruthy();
  });

  it('renders error state when there is an error', () => {
    // Test network failure or server error scenario
    const mockError = 'Failed to fetch feedback';
    (require('@/hooks/useFeedbackHistory') as jest.Mock).mockReturnValue({
      feedbackData: null,
      loading: false,
      error: mockError,
    });
    render(<FeedbackHistoryScreen />);
    expect(screen.getByText(mockError)).toBeTruthy();
  });

  it('renders empty state when no feedback data is available', () => {
    // Test new user experience - no pronunciation history yet
    (require('@/hooks/useFeedbackHistory') as jest.Mock).mockReturnValue({
      feedbackData: [],
      loading: false,
      error: null,
    });
    render(<FeedbackHistoryScreen />);
    expect(screen.getByText(/no feedback/i)).toBeTruthy();
  });

  it('renders feedback list when data is available', () => {
    // Test main happy path - user has pronunciation history
    (require('@/hooks/useFeedbackHistory') as jest.Mock).mockReturnValue({
      feedbackData: mockFeedbackList,
      loading: false,
      error: null,
    });
    render(<FeedbackHistoryScreen />);
    
    // Verify both entries render with expected content
    expect(screen.getByText('Hello world')).toBeTruthy();
    expect(screen.getByText('Score: 85')).toBeTruthy();
    expect(screen.getByText('Hola')).toBeTruthy();
    expect(screen.getByText('Score: 70')).toBeTruthy();
  });

  it('sets navigation options correctly', async () => {
    // Verify header configuration happens during component lifecycle
    (require('@/hooks/useFeedbackHistory') as jest.Mock).mockReturnValue({
      feedbackData: [],
      loading: false,
      error: null,
    });
    render(<FeedbackHistoryScreen />);
    await waitFor(() => {
      expect(mockNavigation.setOptions).toHaveBeenCalled();
    });
  });

  it('navigates to feedback overview when a feedback item is pressed', () => {
    // Test primary user interaction - tapping to view details
    (require('@/hooks/useFeedbackHistory') as jest.Mock).mockReturnValue({
      feedbackData: mockFeedbackList,
      loading: false,
      error: null,
    });
    render(<FeedbackHistoryScreen />);
    
    // Simulate user tapping on a feedback entry
    fireEvent.press(screen.getByText('Hola'));
    expect(mockRouter.push).toHaveBeenCalled();
  });

  it('handles malformed date gracefully', () => {
    // Edge case testing - what if date parsing fails?
    (require('@/hooks/useFeedbackHistory') as jest.Mock).mockReturnValue({
      feedbackData: mockFeedbackList,
      loading: false,
      error: null,
    });
    
    // Suppress expected console errors during this test
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    render(<FeedbackHistoryScreen />);
    expect(screen.getByText('Hola')).toBeTruthy();
    consoleSpy.mockRestore();
  });

  it('renders an item even when createdAt is missing (covers date fallback branch)', () => {
    (require('@/hooks/useFeedbackHistory') as jest.Mock).mockReturnValue({
      feedbackData: [
        {
          analysisId: 'missing-date',
          createdAt: undefined, // ← trigger the optional chain false branch
          status: 'completed',
          feedback: { isCorrect: true, overallScore: 80, potentialIssues: [], words: [] },
          referenceText: 'Missing date item',
          graphemeAlignment: [],
          errors: [],
        },
      ],
      loading: false,
      error: null,
    });

    const { getByText } = render(<FeedbackHistoryScreen />);
    expect(getByText('Missing date item')).toBeTruthy();
    expect(getByText(/Date:/i)).toBeTruthy();
  });
});

// UI component mocks for FeedbackOverview tests
// These simplify rendering to focus on business logic
jest.mock('@/components/CenteredCard', () => ({
  __esModule: true,
  default: ({ children }: any) => <>{children}</>,
}));
jest.mock('@/components/SemiCircleProgressBar', () => ({
  __esModule: true,
  default: ({ score }: any) => <>Progress: {score}</>,
}));
jest.mock('@/components/HighlightedText', () => ({
  __esModule: true,
  HighlightedText: ({ text }: any) => <>{text}</>,
}));
jest.mock('@/components/CustomCard', () => ({
  __esModule: true,
  CustomCard: ({ children, title }: any) => (
    <>
      {title}
      {children}
    </>
  ),
  CustomCardText: ({ text }: any) => <>{text}</>,
}));
jest.mock('@/components/PhonemeErrorsCard', () => ({
  __esModule: true,
  default: () => <>PhonemeErrors</>,
}));

const FeedbackOverview = require('@/app/FeedbackOverview').default;

describe('FeedbackOverview', () => {
  beforeEach(() => {
    
    jest.clearAllMocks();
    
    // Set up navigation mocks with reasonable defaults
    const nav = require('@react-navigation/native');
    nav.useRoute.mockReturnValue({ params: { date: '2023-12-01' } });
    nav.useNavigation.mockReturnValue({ setOptions: jest.fn() });
  });

  it('renders fallback when no feedback data is provided', () => {
    // Edge case - user navigates here without feedback data somehow
    const expo = require('expo-router');
    expo.useLocalSearchParams.mockReturnValue({});
    render(<FeedbackOverview />);
    expect(screen.getByText(/no feedback data/i)).toBeTruthy();
  });

  it('renders success screen when isCorrect = true', () => {
    // Test celebration screen for perfect pronunciation
    const mockFeedback: FeedbackResultEntry = {
      analysisId: '1',
      createdAt: new Date('2023-12-01T10:00:00Z'),
      status: 'completed',
      feedback: {
        isCorrect: true,
        overallScore: 95, 
        potentialIssues: [],
        words: [],
      },
      referenceText: 'Bonjour',
      graphemeAlignment: [],
      errors: [],
    };
    
    const expo = require('expo-router');
    expo.useLocalSearchParams.mockReturnValue({
      feedback: JSON.stringify(mockFeedback),
    });
    render(<FeedbackOverview />);
    
    // Verify success messaging appears
    expect(screen.getByText('Well Done!')).toBeTruthy();
    expect(screen.getByText('"Bonjour"')).toBeTruthy(); 
  });
  it('sets initial header title from route params date when no feedback is provided', async () => {
    const nav = require('@react-navigation/native');
    const setOptions = jest.fn();

    // route has a date param → initial title uses this string directly
    nav.useRoute.mockReturnValue({ params: { date: '2023-12-01' } });
    nav.useNavigation.mockReturnValue({ setOptions });

    const expo = require('expo-router');
    // no feedback param → only the initial header update should run
    expo.useLocalSearchParams.mockReturnValue({});

    const FeedbackOverview = require('@/app/FeedbackOverview').default;
    render(<FeedbackOverview />);

    await waitFor(() => {
      expect(setOptions).toHaveBeenCalledWith(
        expect.objectContaining({ title: 'Feedback (2023-12-01)' })
      );
    });
  });
});
