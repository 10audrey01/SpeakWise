import React from 'react';
import { act, render } from '@testing-library/react-native';
import TabTwoScreen from '../analytics';

// Mock console.log to avoid error logs in tests
jest.spyOn(console, 'log').mockImplementation(() => {});

// Mock dependencies
jest.mock('react-native-gifted-charts', () => ({
  LineChart: () => null,
  BarChart: () => null,
  PieChart: () => null,
}));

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
import AnalyticsScreen from '../analytics';

// Mock useFocusEffect at the module level
jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useFocusEffect: jest.fn((cb) => cb()),
}));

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

const mockUseFeedbackHistory = useFeedbackHistory as jest.Mock;

describe('AnalyticsScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('shows loading indicator when loading', () => {
    mockUseFeedbackHistory.mockReturnValue({ loading: true, error: null, feedbackData: null, refetch: jest.fn() });
    const { getByTestId, getByText } = render(<AnalyticsScreen />);
    expect(getByTestId('loading-indicator')).toBeTruthy();
    expect(getByText(/Fetching your feedback/i)).toBeTruthy();
  });

  it('shows main content when loaded and no error', () => {
    mockUseFeedbackHistory.mockReturnValue({ loading: false, error: null, feedbackData: [], refetch: jest.fn() });
    const { getByText } = render(<AnalyticsScreen />);
    expect(getByText('Performance')).toBeTruthy();
    expect(getByText(/View your performance over time/i)).toBeTruthy();
  });

  it('calls refetch on focus', () => {
    const refetch = jest.fn();
    mockUseFeedbackHistory.mockReturnValue({ loading: false, error: null, feedbackData: [], refetch });
    // useFocusEffect is called in the component, so refetch should be called
    render(<AnalyticsScreen />);
    expect(refetch).toHaveBeenCalled();
  });

  it('shows alert when there is an error fetching data', () => {
    const refetch = jest.fn();
    mockUseFeedbackHistory.mockReturnValue({ loading: false, error: 'Fetch error', feedbackData: null, refetch });
    render(<AnalyticsScreen />);

    const mockAlert = require('react-native').Alert;

    expect(mockAlert.alert).toHaveBeenCalledWith(
      'Error Fetching Data',
      'There was an error fetching your data. Please try again.',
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

  it('refetches data when "Try Again" is pressed', async () => {
    const refetch = jest.fn();
    mockUseFeedbackHistory.mockReturnValue({ loading: false, error: 'Fetch error', feedbackData: null, refetch });
    render(<AnalyticsScreen />);

    const mockAlert = require('react-native').Alert;

    const alertCall = mockAlert.alert.mock.calls[0];
    const tryAgainButton = alertCall[2].find((button: any) => button.text === 'Try Again');

    await act(async () => {
      tryAgainButton.onPress();
    });

    expect(refetch).toHaveBeenCalled();
  });
});
