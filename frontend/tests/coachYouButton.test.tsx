/**
 * @file coachYouButton.test.tsx
 */

import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react-native';
import '@testing-library/jest-native/extend-expect';
import AnalysisModal from '../components/AnalysisModal';
import { GluestackUIProvider } from '@/components/ui/gluestack-ui-provider';

// ---- Mocks ----

// Silence Animated act warnings (Gluestack uses Animated(View))
jest.mock('react-native', () => {
  const RN = jest.requireActual('react-native');
  RN.Animated.timing = jest.fn(() => ({
    start: jest.fn((cb) => cb?.({ finished: true })),
  }));
  RN.Animated.spring = jest.fn(() => ({
    start: jest.fn((cb) => cb?.({ finished: true })),
  }));
  return RN;
});

// Safe area
jest.mock('react-native-safe-area-context', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    SafeAreaView: View,
    useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
  };
});

// FontAwesome icon (we just need it to render)
jest.mock('@expo/vector-icons/FontAwesome', () => 'FontAwesome');

// expo-speech
const speakMock = jest.fn();
const stopMock = jest.fn();
jest.mock('expo-speech', () => ({
  speak: (...args: any[]) => speakMock(...args),
  stop: (...args: any[]) => stopMock(...args),
}));

// ---- Wrapper ----
const wrap = (ui: React.ReactElement) => (
  <GluestackUIProvider>{ui}</GluestackUIProvider>
);

// ---- Base props ----
const baseProps = {
  visible: true,
  loading: false,
  showNext: true,
  onClose: jest.fn(),
};

describe('AnalysisModal', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders modal and bottom bar with Coach/You buttons', () => {
    render(wrap(<AnalysisModal {...baseProps} />));

    expect(screen.getByTestId('analysis-modal')).toBeTruthy();
    expect(screen.getByTestId('analysis-bottom-bar')).toBeTruthy();
    expect(screen.getByTestId('btn-coach')).toBeTruthy();
    expect(screen.getByTestId('btn-you')).toBeTruthy();
  });

  it('shows loading state when loading is true', () => {
    render(wrap(<AnalysisModal {...baseProps} loading={true} />));
    expect(screen.getByTestId('loading-indicator')).toBeTruthy();
  });

  it('does NOT render bottom bar if showNext is false', () => {
    const { queryByTestId } = render(wrap(<AnalysisModal {...baseProps} showNext={false} />));
    expect(queryByTestId('analysis-bottom-bar')).toBeNull();
  });

  it('default TTS is used when no handlers are provided', () => {
    render(wrap(<AnalysisModal {...baseProps} />));

    fireEvent.press(screen.getByTestId('btn-coach'));
    expect(stopMock).toHaveBeenCalledTimes(1);
    expect(speakMock).toHaveBeenCalledTimes(1);
    expect(typeof speakMock.mock.calls[0][0]).toBe('string'); // speaks reference text

    fireEvent.press(screen.getByTestId('btn-you'));
    expect(stopMock).toHaveBeenCalledTimes(2);
    expect(speakMock).toHaveBeenCalledTimes(2);
  });

  it('uses provided handlers instead of TTS', () => {
    const onPressCoach = jest.fn();
    const onPressYou = jest.fn();

    render(
      wrap(
        <AnalysisModal
          {...baseProps}
          onPressCoach={onPressCoach}
          onPressYou={onPressYou}
        />
      )
    );

    fireEvent.press(screen.getByTestId('btn-coach'));
    fireEvent.press(screen.getByTestId('btn-you'));

    expect(onPressCoach).toHaveBeenCalledTimes(1);
    expect(onPressYou).toHaveBeenCalledTimes(1);
    expect(speakMock).not.toHaveBeenCalled();
    expect(stopMock).not.toHaveBeenCalled();
  });

  it('disables buttons when loading or disabled props are true', () => {
    const { rerender } = render(wrap(<AnalysisModal {...baseProps} loading={true} />));

    expect(screen.getByTestId('btn-coach')).toBeDisabled();
    expect(screen.getByTestId('btn-you')).toBeDisabled();

    rerender(
      wrap(
        <AnalysisModal
          {...baseProps}
          loading={false}
          coachDisabled={true}
          youDisabled={true}
        />
      )
    );

    expect(screen.getByTestId('btn-coach')).toBeDisabled();
    expect(screen.getByTestId('btn-you')).toBeDisabled();
  });

  it('calls onClose when the close button is pressed', () => {
    const onClose = jest.fn();
    render(wrap(<AnalysisModal {...baseProps} onClose={onClose} />));

    fireEvent.press(screen.getByTestId('close-modal'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
