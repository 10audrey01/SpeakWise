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

// Mock CustomButton to render as a simple touchable with text
jest.mock('@/components/CustomButton', () => {
  const React = require('react');
  const { TouchableOpacity, Text } = require('react-native');
  return function CustomButton({ text, onPress, ...rest }: any) {
    return (
      <TouchableOpacity onPress={onPress} {...rest}>
        <Text>{text}</Text>
      </TouchableOpacity>
    );
  };
});

// Mock confirmation alert utility
jest.mock('@/utils/ConfirmationAlertUtils', () => ({
  createConfirmationAlert: jest.fn(({ onConfirm }) => {
    // Simulate immediate confirmation for testing
    if (onConfirm) onConfirm();
  }),
}));

describe('OnboardingTutorial', () => {
  it('renders the tutorial with proper structure', () => {
    // Render the tutorial and check that key structural elements are present:
    // - pager view for navigation
    // - welcome title on first slide
    // - Next button (since it's not the last slide initially)
    // - skip tutorial text
    const { getByTestId, getByText, queryByText, queryByTestId } = render(<OnboardingTutorial onFinish={jest.fn()} />);

    // Main structure
    expect(getByTestId('pager')).toBeTruthy();

    // First slide content
    expect(getByText('Welcome!')).toBeTruthy();
    expect(getByText('We will be showing you how to use our application.')).toBeTruthy();

    // Navigation elements
    expect(getByText('Next')).toBeTruthy();
    expect(getByText('Skip tutorial')).toBeTruthy();

    // Should not show "Start Practising" button on first slide
    expect(queryByText('Start Practising')).toBeNull();

    // Videos should NOT render on the first slide (Welcome slide has no video)
    expect(queryByTestId('video')).toBeNull();
  });

  it('renders video when navigated to a slide with video content', () => {
    // Navigate to a slide that has video content and verify video is rendered
    const { getByText, queryByTestId } = render(<OnboardingTutorial onFinish={jest.fn()} />);

    // Press Next to go to the second slide (which has a video)
    const nextButton = getByText('Next');
    fireEvent.press(nextButton);

    // After navigating to slide with video content, a video should be present
    // Note: This tests the conditional rendering logic for videos
    const video = queryByTestId('video');
    expect(video).toBeTruthy();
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

  it('calls onFinish when reaching the last slide', () => {
    // Test handleFinish function by navigating to last slide and pressing button
    const onFinish = jest.fn();
    const { getByText } = render(<OnboardingTutorial onFinish={onFinish} />);

    // Navigate to the last slide by pressing Next multiple times
    // First slide -> second slide -> ... -> last slide
    let nextButton = getByText('Next');

    // Press Next until we reach the last slide (should show "Start Practising")
    while (nextButton) {
      fireEvent.press(nextButton);
      try {
        nextButton = getByText('Next');
      } catch {
        // No more Next button, should be on last slide
        break;
      }
    }

    // Should now show "Start Practising" button
    const startButton = getByText('Start Practising');
    fireEvent.press(startButton);

    // Should call onFinish
    expect(onFinish).toHaveBeenCalled();
  });

  it('shows confirmation alert when pressing skip tutorial', () => {
    // Test exitConfirmationAlert function
    const onFinish = jest.fn();
    const { getByText } = render(<OnboardingTutorial onFinish={onFinish} />);

    // Press "Skip tutorial"
    const skipButton = getByText('Skip tutorial');
    fireEvent.press(skipButton);

    // Since we mocked createConfirmationAlert to auto-confirm, onFinish should be called
    expect(onFinish).toHaveBeenCalled();
  });
});
