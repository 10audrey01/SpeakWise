import React from 'react';
import { render } from '@testing-library/react-native';
import TabTwoScreen from '../analytics';

// Mock console.log to avoid error logs in tests
jest.spyOn(console, 'log').mockImplementation(() => {});

// Mock dependencies
jest.mock('@/components/ui/gluestack-ui-provider', () => ({ GluestackUIProvider: ({ children }: any) => children }));
jest.mock('@/services/feedbackHistoryService', () => ({
  getFeedbackHistory: jest.fn(),
}));
jest.mock('@/contexts/AuthContext', () => ({
  useAuth: jest.fn(),
}));

jest.mock('react-native-safe-area-context', () => {
  const actual = jest.requireActual('react-native-safe-area-context');
  const { View } = jest.requireActual('react-native');
  return { ...actual, useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }), SafeAreaView: View };
});

// Mock useFeedbackHistory as a jest function
jest.mock('@/hooks/useFeedbackHistory', () => jest.fn());
import useFeedbackHistory from '@/hooks/useFeedbackHistory';

// Mock useFocusEffect at the module level
jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useFocusEffect: jest.fn((cb) => cb()),
}));

const mockUseFeedbackHistory = useFeedbackHistory as jest.Mock;

describe('AnalyticsScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('shows loading indicator when loading', () => {
    mockUseFeedbackHistory.mockReturnValue({ loading: true, error: null, feedbackData: null, refetch: jest.fn() });
    const { getByTestId, getByText } = render(<TabTwoScreen />);
    expect(getByTestId('loading-indicator')).toBeTruthy();
    expect(getByText(/Fetching your feedback/i)).toBeTruthy();
  });

  it('shows error message when error is present', () => {
    mockUseFeedbackHistory.mockReturnValue({
      loading: false,
      error: 'Something went wrong',
      feedbackData: null,
      refetch: jest.fn(),
    });
    const { getByText } = render(<TabTwoScreen />);
    expect(getByText('Something went wrong')).toBeTruthy();
  });

  it('shows main content when loaded and no error', () => {
    mockUseFeedbackHistory.mockReturnValue({ loading: false, error: null, feedbackData: [], refetch: jest.fn() });
    const { getByText } = render(<TabTwoScreen />);
    expect(getByText('Performance')).toBeTruthy();
    expect(getByText(/View your performance over time/i)).toBeTruthy();
  });

  it('calls refetch on focus', () => {
    const refetch = jest.fn();
    mockUseFeedbackHistory.mockReturnValue({ loading: false, error: null, feedbackData: [], refetch });
    // useFocusEffect is called in the component, so refetch should be called
    render(<TabTwoScreen />);
    expect(refetch).toHaveBeenCalled();
  });
});
