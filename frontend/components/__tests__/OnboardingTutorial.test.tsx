// components/__tests__/OnboardingTutorial.test.tsx
import { fireEvent, render } from '@testing-library/react-native';
import React from 'react';

// Import AFTER mocks
import OnboardingTutorial from '@/components/OnboardingTutorial';

// --- Safe Area mock ---
jest.mock('react-native-safe-area-context', () => {
  const actual = jest.requireActual('react-native-safe-area-context');
  const { View } = jest.requireActual('react-native');
  return {
    ...actual,
    useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
    SafeAreaView: View,
  };
});

// --- AsyncStorage mock ---
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

// --- OnboardingStorage mock ---
jest.mock('@/utils/OnboardingStorage', () => ({
  __esModule: true,
  getHasSeenOnboarding: jest.fn().mockResolvedValue(true),
  setHasSeenOnboarding: jest.fn().mockResolvedValue(undefined),
}));

// --- PagerView mock (renders children directly) ---
jest.mock('react-native-pager-view', () => {
  const React = require('react');
  const { View } = require('react-native');
  const PagerViewMock = ({ children, testID = 'pager' }: any) => <View testID={testID}>{children}</View>;
  PagerViewMock.displayName = 'PagerView';
  return PagerViewMock;
});

// --- expo-av Video mock with imperative ref ---
jest.mock('expo-av', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    ResizeMode: { CONTAIN: 'contain' },
    Video: (() => {
      const VideoMock = React.forwardRef((props: any, ref: any) => {
        React.useImperativeHandle(ref, () => ({
          playAsync: jest.fn(),
          pauseAsync: jest.fn(),
        }));
        return <View testID="video" {...props} />;
      });
      VideoMock.displayName = 'Video';
      return VideoMock;
    })(),
  };
});

// --- Minimal Button mock (keeps press behavior simple) ---
jest.mock('@/components/ui/button', () => {
  const React = require('react');
  const { TouchableOpacity, Text } = require('react-native');
  return {
    Button: ({ onPress, children, ...rest }: any) => (
      <TouchableOpacity onPress={onPress} accessibilityRole="button" {...rest}>
        {children}
      </TouchableOpacity>
    ),
    ButtonText: ({ children }: any) => <Text>{children}</Text>,
  };
});

describe('OnboardingTutorial', () => {
  it('renders the first slide', () => {
    const { getAllByTestId, getAllByText } = render(<OnboardingTutorial onFinish={jest.fn()} />);
    // Videos present
    expect(getAllByTestId('video').length).toBeGreaterThan(0);
    // The welcome headline exists among slides (multiple are fine due to mock)
    expect(getAllByText(/Welcome!/i).length).toBeGreaterThan(0);
    // Shows a "Next" CTA (at least one)
    expect(getAllByText(/Next/i).length).toBeGreaterThan(0);
  });

  it('pressing Next on a non-final slide does not finish', () => {
    const onFinish = jest.fn();
    const { getAllByText, queryAllByText } = render(<OnboardingTutorial onFinish={onFinish} />);

    // Press one of the "Next" CTAs
    const nextButtons = getAllByText(/Next/i);
    fireEvent.press(nextButtons[0]);

    // Not the last slide yet → no finish
    expect(onFinish).not.toHaveBeenCalled();

    // Still shows some "Next" CTA(s) after moving forward
    expect(queryAllByText(/Next/i).length).toBeGreaterThan(0);
  });
});
