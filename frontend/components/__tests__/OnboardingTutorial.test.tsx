// File purpose: Unit tests for the OnboardingTutorial component. Mocks external dependencies
// (safe area, storage, pager, video, and Button) to provide a stable, deterministic test environment.
import { fireEvent, render } from '@testing-library/react-native';
import React from 'react';
import OnboardingTutorial from '@/components/OnboardingTutorial';

// Mock safe area hooks and view so layout isn't affected by device insets during tests.
jest.mock('react-native-safe-area-context', () => {
  const actual = jest.requireActual('react-native-safe-area-context');
  const { View } = jest.requireActual('react-native');
  return {
    ...actual,
    useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
    SafeAreaView: View,
  };
});

// Uses the official AsyncStorage jest mock to avoid touching real storage.
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

//Control seen-state in tests.
jest.mock('@/utils/OnboardingStorage', () => ({
  __esModule: true,
  getHasSeenOnboarding: jest.fn().mockResolvedValue(true),
  setHasSeenOnboarding: jest.fn().mockResolvedValue(undefined),
}));

// Render PagerView children inline so tests don't rely on native pager behavior.
jest.mock('react-native-pager-view', () => {
  const React = require('react');
  const { View } = require('react-native');
  const PagerViewMock = ({ children, testID = 'pager' }: any) => <View testID={testID}>{children}</View>;
  PagerViewMock.displayName = 'PagerView';
  return PagerViewMock;
});


// Video mock that exposes play/pause via ref to match component usage.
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

// Simplified Button and ButtonText so tests can trigger presses and read labels.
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
    // Render the tutorial and check that key UI elements are present:
    // - at least one video (mocked)
    // - welcome headline among slides
    // - at least one Next CTA
    const { getAllByTestId, getAllByText } = render(<OnboardingTutorial onFinish={jest.fn()} />);
    // Videos present
    expect(getAllByTestId('video').length).toBeGreaterThan(0);
    // The welcome headline exists among slides (multiple are fine due to mock)
    expect(getAllByText(/Welcome!/i).length).toBeGreaterThan(0);
    // Shows a "Next" CTA (at least one)
    expect(getAllByText(/Next/i).length).toBeGreaterThan(0);
  });

  it('pressing Next on a non-final slide does not finish', () => {
    // Ensure pressing Next on a non-final slide advances internally but does not call onFinish.
    const onFinish = jest.fn();
    const { getAllByText, queryAllByText } = render(<OnboardingTutorial onFinish={onFinish} />);

    // Press one of the "Next" CTAs
    const nextButtons = getAllByText(/Next/i);
    fireEvent.press(nextButtons[0]);

    // No finish
    expect(onFinish).not.toHaveBeenCalled();

    // Still shows some "Next" CTA(s) after moving forward
    expect(queryAllByText(/Next/i).length).toBeGreaterThan(0);
  });
});
