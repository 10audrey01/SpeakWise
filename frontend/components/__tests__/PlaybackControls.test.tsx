/*
  Test file: PlaybackControls
  Purpose: Tests the playback controls for speech feedback including TTS playback
  for reference text ("Coach" button) and user recording playback ("You" button).
*/

import { act, fireEvent, render } from '@testing-library/react-native';
import { Audio } from 'expo-av';
import * as Speech from 'expo-speech';
import React from 'react';
import PlaybackControls from '../PlaybackControls';

// Vector icon mocks
jest.mock('@expo/vector-icons/FontAwesome', () => {
  const MockFontAwesome = (props: any) => <text {...props}>FA</text>;
  MockFontAwesome.displayName = 'MockFontAwesome';
  return MockFontAwesome;
});

jest.mock('expo-speech', () => ({ speak: jest.fn(), stop: jest.fn() }));
jest.mock('expo-av', () => ({
  Audio: {
    Sound: {
      createAsync: jest.fn(() =>
        Promise.resolve({
          sound: {
            playAsync: jest.fn(),
            unloadAsync: jest.fn(),
            stopAsync: jest.fn(),
          },
        }),
      ),
    },
  },
}));

// Mock console.log and console.warn to avoid logs in tests
jest.spyOn(console, 'log').mockImplementation(() => {});
jest.spyOn(console, 'warn').mockImplementation(() => {});

describe('PlaybackControls', () => {
  const defaultProps = {
    referenceText: 'She sells seashells by the seashore',
    recordingUri: 'file:///mock.wav',
    coachDisabled: false,
    youDisabled: false,
    bottomInset: 0,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Rendering', () => {
    it('renders Coach and You buttons', () => {
      const { getByText, getByTestId } = render(<PlaybackControls {...defaultProps} />);

      expect(getByTestId('analysis-bottom-bar')).toBeTruthy();
      expect(getByText('Coach')).toBeTruthy();
      expect(getByText('You')).toBeTruthy();
    });

    it('renders with custom bottom inset', () => {
      const { getByTestId } = render(<PlaybackControls {...defaultProps} bottomInset={20} />);

      const container = getByTestId('analysis-bottom-bar');
      expect(container.props.style.some((style: any) => style.paddingBottom === 20)).toBeTruthy();
    });
  });

  describe('Coach button (TTS)', () => {
    it('calls TTS when Coach button is pressed', async () => {
      const { getByTestId } = render(<PlaybackControls referenceText="Hello world" recordingUri={null} />);

      await act(async () => {
        fireEvent.press(getByTestId('btn-coach'));
      });

      expect(Speech.speak).toHaveBeenCalledWith('Hello world', expect.any(Object));
    });

    it('plays reference text when Coach button is pressed', async () => {
      const { getByTestId } = render(<PlaybackControls {...defaultProps} />);

      await act(async () => {
        fireEvent.press(getByTestId('btn-coach'));
      });

      expect(Speech.stop).toHaveBeenCalled();
      expect(Speech.speak).toHaveBeenCalledWith('She sells seashells by the seashore', {
        language: 'en-US',
        pitch: 1.0,
        rate: 1.0,
      });
    });

    it('trims whitespace from reference text', async () => {
      const { getByTestId } = render(<PlaybackControls {...defaultProps} referenceText="  Hello world  " />);

      await act(async () => {
        fireEvent.press(getByTestId('btn-coach'));
      });

      expect(Speech.speak).toHaveBeenCalledWith('Hello world', {
        language: 'en-US',
        pitch: 1.0,
        rate: 1.0,
      });
    });

    it('handles TTS errors gracefully', async () => {
      (Speech.speak as jest.Mock).mockImplementationOnce(() => {
        throw new Error('TTS error');
      });

      const { getByTestId } = render(<PlaybackControls {...defaultProps} />);

      await act(async () => {
        fireEvent.press(getByTestId('btn-coach'));
      });

      expect(console.warn).toHaveBeenCalledWith('TTS error:', expect.any(Error));
    });
  });

  describe('You button (Recording playback)', () => {
    it('plays recording when You button is pressed', async () => {
      const { getByTestId } = render(<PlaybackControls referenceText="Hello world" recordingUri="file:///mock.wav" />);

      await act(async () => {
        fireEvent.press(getByTestId('btn-you'));
      });

      expect(Audio.Sound.createAsync).toHaveBeenCalledWith({ uri: 'file:///mock.wav' });
    });

    it('handles missing recording URI gracefully', async () => {
      const { getByTestId } = render(<PlaybackControls {...defaultProps} recordingUri={null} />);

      await act(async () => {
        fireEvent.press(getByTestId('btn-you'));
      });

      expect(console.log).toHaveBeenCalledWith('No recording available');
      expect(Audio.Sound.createAsync).not.toHaveBeenCalled();
    });

    it('handles empty recording URI gracefully', async () => {
      const { getByTestId } = render(<PlaybackControls {...defaultProps} recordingUri="" />);

      await act(async () => {
        fireEvent.press(getByTestId('btn-you'));
      });

      expect(console.log).toHaveBeenCalledWith('No recording available');
      expect(Audio.Sound.createAsync).not.toHaveBeenCalled();
    });

    it('handles playback errors gracefully', async () => {
      (Audio.Sound.createAsync as jest.Mock).mockImplementationOnce(() => {
        throw new Error('Playback error');
      });

      const { getByTestId } = render(<PlaybackControls {...defaultProps} />);

      await act(async () => {
        fireEvent.press(getByTestId('btn-you'));
      });

      expect(console.warn).toHaveBeenCalledWith('Error playing recording:', expect.any(Error));
    });
  });

  describe('Props validation', () => {
    it('renders without optional props', () => {
      const { getByTestId } = render(<PlaybackControls />);

      expect(getByTestId('analysis-bottom-bar')).toBeTruthy();
      expect(getByTestId('btn-coach')).toBeTruthy();
      expect(getByTestId('btn-you')).toBeTruthy();
    });
  });
});
