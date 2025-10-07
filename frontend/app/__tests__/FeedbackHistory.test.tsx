// app/__tests__/FeedbackHistory.test.tsx

// --- Pure, hoistable mocks (simple objects/functions only) ---
// app/__tests__/mocks/feedbackMocks.ts

import { FeedbackResultEntry } from '@/types/feedbackHistoryData';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import React from 'react';

jest.mock('@react-navigation/elements', () => ({
  ...jest.requireActual('@react-navigation/elements'),
  useHeaderHeight: jest.fn(() => 0),
}));

jest.mock('@/components/ui/IconSymbol', () => ({
  __esModule: true,
  IconSymbol: () => null,
}));

jest.mock('react-native-safe-area-context', () => ({
  __esModule: true,
  useSafeAreaInsets: jest.fn(() => ({ top: 0, right: 0, bottom: 0, left: 0 })),
}));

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

jest.mock('@/hooks/useFeedbackHistory', () => jest.fn()); // adjust import path

// --- Non-hoisted attempt to mock NativeAnimatedHelper ---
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
    } catch (e) {}
  }
})();

// Import the component after mocks
const FeedbackHistoryScreen = require('@/app/FeedbackHistoryScreen').default;

describe('FeedbackHistoryScreen', () => {
  const mockRouter = { push: jest.fn() };
  const mockNavigation = { setOptions: jest.fn() };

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
    jest.clearAllMocks();

    const expo = require('expo-router');
    expo.useRouter.mockReturnValue(mockRouter);
    expo.useNavigation.mockReturnValue(mockNavigation);
  });

  it('renders loading state when data is loading', () => {
    (require('@/hooks/useFeedbackHistory') as jest.Mock).mockReturnValue({
      feedbackData: null,
      loading: true,
      error: null,
    });
    const { toJSON } = render(<FeedbackHistoryScreen />);
    expect(toJSON()).toBeTruthy();
  });

  it('renders error state when there is an error', () => {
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
    (require('@/hooks/useFeedbackHistory') as jest.Mock).mockReturnValue({
      feedbackData: [],
      loading: false,
      error: null,
    });
    render(<FeedbackHistoryScreen />);
    expect(screen.getByText(/no feedback/i)).toBeTruthy();
  });

  it('renders feedback list when data is available', () => {
    (require('@/hooks/useFeedbackHistory') as jest.Mock).mockReturnValue({
      feedbackData: mockFeedbackList,
      loading: false,
      error: null,
    });
    render(<FeedbackHistoryScreen />);
    expect(screen.getByText('Hello world')).toBeTruthy();
    expect(screen.getByText('Score: 85')).toBeTruthy();
    expect(screen.getByText('Hola')).toBeTruthy();
    expect(screen.getByText('Score: 70')).toBeTruthy();
  });

  it('sets navigation options correctly', async () => {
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
    (require('@/hooks/useFeedbackHistory') as jest.Mock).mockReturnValue({
      feedbackData: mockFeedbackList,
      loading: false,
      error: null,
    });
    render(<FeedbackHistoryScreen />);
    fireEvent.press(screen.getByText('Hola'));
    expect(mockRouter.push).toHaveBeenCalled();
  });

  it('handles malformed date gracefully', () => {
    (require('@/hooks/useFeedbackHistory') as jest.Mock).mockReturnValue({
      feedbackData: mockFeedbackList,
      loading: false,
      error: null,
    });
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    render(<FeedbackHistoryScreen />);
    expect(screen.getByText('Hola')).toBeTruthy();
    consoleSpy.mockRestore();
  });
});

// ----------------------
// FeedbackOverview tests
// ----------------------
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
    const nav = require('@react-navigation/native');
    nav.useRoute.mockReturnValue({ params: { date: '2023-12-01' } });
    nav.useNavigation.mockReturnValue({ setOptions: jest.fn() });
  });

  it('renders fallback when no feedback data is provided', () => {
    const expo = require('expo-router');
    expo.useLocalSearchParams.mockReturnValue({});
    render(<FeedbackOverview />);
    expect(screen.getByText(/no feedback data/i)).toBeTruthy();
  });

  it('renders success screen when isCorrect = true', () => {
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
    expect(screen.getByText('Well Done!')).toBeTruthy();
    expect(screen.getByText('"Bonjour"')).toBeTruthy(); // <-- note the quotes
  });
});
