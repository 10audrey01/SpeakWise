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

// Capture AnalyticsChart props globally for assertions (affects only added tests)
const __capturedCharts: any[] = [];
jest.mock('@/components/AnalyticsChart', () => ({
  __esModule: true,
  default: (props: any) => {
    __capturedCharts.push(props);
    return null;
  },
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

describe('AnalyticsScreen (additional tests)', () => {
  // Use the already-declared top-level mockUseFeedbackHistory
  // and grab the calculator mock via require (safe)
  const mockCalc = (require('@/utils/AnalyticsUtils').calculateDailyFeedbackStats as jest.Mock);

  beforeEach(() => {
    jest.clearAllMocks();
  });

 it('renders headers and three AnalyticsChart components with correct titles/colors and averaged weekday data', () => {
  // Clear captured props from any prior tests
  __capturedCharts.length = 0;

  // Dates: Mon (two entries) and Tue (one entry)
  const mon1 = new Date(2025, 8, 22);
  const mon2 = new Date(2025, 8, 29);
  const tue1 = new Date(2025, 8, 23);

  // Ensure hook returns a non-loading, non-error state
  mockUseFeedbackHistory.mockReturnValue({
    loading: false,
    error: null,
    feedbackData: [],
    refetch: jest.fn(),
  });

  // Spy on the calculator AFTER import (affects the already-loaded module)
  const analyticsUtils = require('@/utils/AnalyticsUtils');
  jest.spyOn(analyticsUtils, 'calculateDailyFeedbackStats').mockReturnValue([
    { date: mon1, averageScore: 40, averagePotentialIssues: 2, averagePhonemeErrors: 5 },
    { date: mon2, averageScore: 60, averagePotentialIssues: 4, averagePhonemeErrors: 3 },
    { date: tue1, averageScore: 20, averagePotentialIssues: 8, averagePhonemeErrors: 1 },
  ]);

  // Render
  const Screen = require('../analytics').default;
  const { getByText } = render(<Screen />);

  // Headers visible
  expect(getByText('Performance')).toBeTruthy();
  expect(getByText(/View your performance over time/i)).toBeTruthy();

  // Three charts rendered (first three renders have intial value of 0)
  expect(__capturedCharts.length).toBeGreaterThanOrEqual(3);

  const last3 = __capturedCharts.slice(-3);
  const propsAt = (i: number) => last3[i];

  // Titles & colors
  expect(propsAt(0).title).toBe('Average Score vs Day');
  expect(propsAt(0).color).toBe('#512888');

  expect(propsAt(1).title).toBe('Average Issues vs Day');
  expect(propsAt(1).color).toBe('#F880A1');

  expect(propsAt(2).title).toBe('Average Errors vs Day');
  expect(propsAt(2).color).toBe('#FFCC01');

  // Each chart receives Mon..Sun
  for (let i = 0; i < 3; i++) {
    const data = propsAt(i).data;
    expect(Array.isArray(data)).toBe(true);
    expect(data).toHaveLength(7);

    const expectedLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    // Map JS getDay() (Sun=0..Sat=6) to Monday-first index (Mon=0..Sun=6)
    const todayIndex = (new Date().getDay() + 6) % 7;
    expectedLabels[todayIndex] = 'Today';

    expect(data.map((d: any) => d.label)).toEqual(expectedLabels);
  }

  // Score averages: Mon = (40+60)/2 = 50; Tue = 20; others 0
  const scoreData = propsAt(0).data;
  const val = (label: string) => scoreData.find((d: any) => d.label === label)?.value ?? -1;
  expect(val('Mon')).toBe(50);
  expect(val('Tue')).toBe(20);
  expect(val('Wed')).toBe(0);

  // Issues: Mon = (2+4)/2 = 3; Tue = 8
  const issuesData = propsAt(1).data;
  const vi = (label: string) => issuesData.find((d: any) => d.label === label)?.value ?? -1;
  expect(vi('Mon')).toBe(3);
  expect(vi('Tue')).toBe(8);
  expect(vi('Wed')).toBe(0);

  // Errors: Mon = (5+3)/2 = 4; Tue = 1
  const errorsData = propsAt(2).data;
  const ve = (label: string) => errorsData.find((d: any) => d.label === label)?.value ?? -1;
  expect(ve('Mon')).toBe(4);
  expect(ve('Tue')).toBe(1);
  expect(ve('Wed')).toBe(0);
});

  it('invokes createConfirmationAlert on error and refetches on confirm (Alert path preserved)', async () => {
    const refetch = jest.fn();
    mockUseFeedbackHistory.mockReturnValue({
      loading: false,
      error: 'Fetch error',
      feedbackData: null,
      refetch,
    });

    const { default: Screen } = require('../analytics');
    render(<Screen />);

    const mockAlert = require('react-native').Alert;
    const alertCall = mockAlert.alert.mock.calls[0];
    const tryAgainButton = alertCall[2].find((b: any) => b.text === 'Try Again');

    await act(async () => {
      tryAgainButton.onPress();
    });

    expect(refetch).toHaveBeenCalled();
  });
});


