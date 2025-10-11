// app/(tabs)/__tests__/analytics.test.tsx
import React from 'react';
import { act, render, waitFor, fireEvent } from '@testing-library/react-native';
import AnalyticsScreen from '../analytics';

// ─────────────────── third-party visual components (stubbed) ───────────────────
jest.mock('react-native-gifted-charts', () => ({
  LineChart: () => null,
  BarChart: () => null,
  PieChart: () => null,
}));

// ─────────────────────────── capture AnalyticsChart props ──────────────────────
const __capturedCharts: any[] = [];
jest.mock('@/components/AnalyticsChart', () => ({
  __esModule: true,
  default: (props: any) => {
    __capturedCharts.push(props);
    return null;
  },
}));

// ───────────────────────── UI providers & deps (simple stubs) ──────────────────
jest.mock('@/components/ui/gluestack-ui-provider', () => ({
  GluestackUIProvider: ({ children }: any) => children,
}));

jest.mock('@/services/feedbackHistoryService', () => ({
  getFeedbackHistory: jest.fn(),
}));

// Auth (default usable)
jest.mock('@/contexts/AuthContext', () => ({
  useAuth: jest.fn(() => ({ user: { uid: 'u1' }, isLoading: false })),
}));

// Safe area
jest.mock('react-native-safe-area-context', () => {
  const actual = jest.requireActual('react-native-safe-area-context');
  const { View } = jest.requireActual('react-native');
  return { ...actual, useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }), SafeAreaView: View };
});

// ─────────────────── replace useFeedbackHistory with a jest fn ─────────────────
jest.mock('@/hooks/useFeedbackHistory', () => jest.fn());
import useFeedbackHistory from '@/hooks/useFeedbackHistory';
const mockUseFeedbackHistory = useFeedbackHistory as jest.Mock;

// Focus effect → call callback immediately
jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useFocusEffect: jest.fn((cb) => cb()),
}));

// RN Alert → controllable mock
jest.mock('react-native', () => {
  const RN = jest.requireActual('react-native');
  const MockedAlert = { alert: jest.fn() };
  return Object.defineProperty(RN, 'Alert', { value: MockedAlert, writable: true });
});

// ───────────────────────────── MOCK RNPickerSelect ─────────────────────────────
// This lets us fire onOpen / onValueChange / onClose in tests to hit lines 135–140.
jest.mock('react-native-picker-select', () => {
  const React = require('react');
  const { View, Pressable, Text } = require('react-native');
  return ({ onValueChange, onOpen, onClose, children }: any) => (
    <View>
      <Pressable testID="picker-open" onPress={() => onOpen && onOpen()}>
        <Text>Open</Text>
      </Pressable>
      <Pressable
        testID="picker-change-14"
        onPress={() => onValueChange && onValueChange('14 Days')}
      >
        <Text>ChangeTo14</Text>
      </Pressable>
      <Pressable testID="picker-close" onPress={() => onClose && onClose()}>
        <Text>Close</Text>
      </Pressable>
      {children}
    </View>
  );
});

// ───────────────────────────────── BASE TESTS ──────────────────────────────────
describe('AnalyticsScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    __capturedCharts.length = 0;
  });

  it('shows loading indicator when loading', () => {
    mockUseFeedbackHistory.mockReturnValue({
      loading: true,
      error: null,
      feedbackData: null,
      refetch: jest.fn(),
    });

    const { getByTestId, getByText } = render(<AnalyticsScreen />);
    expect(getByTestId('loading-indicator')).toBeTruthy();
    expect(getByText(/Fetching your feedback/i)).toBeTruthy();
  });

  it('shows main content when loaded and no error', () => {
    mockUseFeedbackHistory.mockReturnValue({
      loading: false,
      error: null,
      feedbackData: [],
      refetch: jest.fn(),
    });

    const { getByText } = render(<AnalyticsScreen />);
    expect(getByText('Performance')).toBeTruthy();
    expect(getByText(/View your performance over time/i)).toBeTruthy();
  });

  it('calls refetch on focus', () => {
    const refetch = jest.fn();
    mockUseFeedbackHistory.mockReturnValue({
      loading: false,
      error: null,
      feedbackData: [],
      refetch,
    });

    render(<AnalyticsScreen />);
    expect(refetch).toHaveBeenCalled();
  });

  it('shows alert when there is an error fetching data', () => {
    const refetch = jest.fn();
    mockUseFeedbackHistory.mockReturnValue({
      loading: false,
      error: 'Fetch error',
      feedbackData: null,
      refetch,
    });

    render(<AnalyticsScreen />);
    const mockAlert = require('react-native').Alert;

    expect(mockAlert.alert).toHaveBeenCalledWith(
      'Error Fetching Data',
      'There was an error fetching your data. Please try again.',
      [
        { text: 'Go Back', onPress: expect.any(Function), style: 'cancel' },
        { text: 'Try Again', onPress: expect.any(Function) },
      ],
    );
  });

  it('refetches data when "Try Again" is pressed', async () => {
    const refetch = jest.fn();
    mockUseFeedbackHistory.mockReturnValue({
      loading: false,
      error: 'Fetch error',
      feedbackData: null,
      refetch,
    });

    render(<AnalyticsScreen />);
    const mockAlert = require('react-native').Alert;

    const alertCall = mockAlert.alert.mock.calls[0];
    const tryAgainButton = alertCall[2].find((b: any) => b.text === 'Try Again');

    await act(async () => {
      tryAgainButton.onPress();
    });

    expect(refetch).toHaveBeenCalled();
  });
});

// ───────────── Additional coverage: charts & RNPickerSelect interactions ────────
describe('AnalyticsScreen (additional tests)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    __capturedCharts.length = 0;
  });

  it('renders headers and AnalyticsChart components with correct titles/colors and averaged weekday data', () => {
    // mock date only for no-arg calls
    const RealDate = Date;
    global.Date = jest.fn().mockImplementation((...args: any[]) => {
      if (args.length === 0) return new RealDate(2025, 8, 30); // 30 Sep 2025
      return Reflect.construct(RealDate, args);
    }) as any;

    const mon1 = new RealDate(2025, 8, 22);
    const mon2 = new RealDate(2025, 8, 29);
    const tue1 = new RealDate(2025, 8, 23);

    mockUseFeedbackHistory.mockReturnValue({
      loading: false,
      error: null,
      feedbackData: [],
      refetch: jest.fn(),
    });

    const analyticsUtils = require('@/utils/AnalyticsUtils');
    jest.spyOn(analyticsUtils, 'calculateDailyFeedbackStats').mockReturnValue([
      { date: mon1, averageScore: 40, averagePotentialIssues: 2, averagePhonemeErrors: 5 },
      { date: mon2, averageScore: 60, averagePotentialIssues: 4, averagePhonemeErrors: 3 },
      { date: tue1, averageScore: 20, averagePotentialIssues: 8, averagePhonemeErrors: 1 },
    ]);

    const Screen = require('../analytics').default;
    const { getByText } = render(<Screen />);

    expect(getByText('Performance')).toBeTruthy();
    expect(getByText(/View your performance over time/i)).toBeTruthy();

    expect(__capturedCharts.length).toBeGreaterThanOrEqual(3);
    const last3 = __capturedCharts.slice(-3);
    const at = (i: number) => last3[i];

    expect(at(0).title).toBe('Average Score vs Day');
    expect(at(0).color).toBe('#512888');

    expect(at(1).title).toBe('Average Issues vs Day');
    expect(at(1).color).toBe('#F880A1');

    expect(at(2).title).toBe('Average Errors vs Day');
    expect(at(2).color).toBe('#FFCC01');

    for (let i = 0; i < 3; i++) {
      expect(Array.isArray(at(i).data)).toBe(true);
      expect(at(i).data).toHaveLength(28);
    }

    const score = at(0).data;
    const v = (label: string) => score.find((d: any) => d.label === label)?.value ?? -1;
    expect(v('Today')).toBe(0);
    expect(v('29/9')).toBe(60);
    expect(v('23/9')).toBe(20);
    expect(v('22/9')).toBe(40);

    const issues = at(1).data;
    const vi = (label: string) => issues.find((d: any) => d.label === label)?.value ?? -1;
    expect(vi('Today')).toBe(0);
    expect(vi('29/9')).toBe(4);
    expect(vi('23/9')).toBe(8);
    expect(vi('22/9')).toBe(2);

    const errors = at(2).data;
    const ve = (label: string) => errors.find((d: any) => d.label === label)?.value ?? -1;
    expect(ve('Today')).toBe(0);
    expect(ve('29/9')).toBe(3);
    expect(ve('23/9')).toBe(1);
    expect(ve('22/9')).toBe(5);

    global.Date = RealDate;
  });

  it('opens the picker, changes to "14 Days", and closes (covers lines 135–140)', async () => {
    mockUseFeedbackHistory.mockReturnValue({
      loading: false,
      error: null,
      feedbackData: [],
      refetch: jest.fn(),
    });

    const { getByText, getByTestId } = render(<AnalyticsScreen />);

    // Initial label
    expect(getByText(/Last 7 Days/i)).toBeTruthy();

    // Trigger onOpen → internal state flips (not directly visible, but executed)
    fireEvent.press(getByTestId('picker-open'));

    // Change value to 14 days → label updates
    fireEvent.press(getByTestId('picker-change-14'));
    await waitFor(() => {
      expect(getByText(/Last 14 Days/i)).toBeTruthy();
    });

    // Trigger onClose → executed path
    fireEvent.press(getByTestId('picker-close'));
  });
});
