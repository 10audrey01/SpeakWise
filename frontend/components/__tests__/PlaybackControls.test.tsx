import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import PlaybackControls from '../PlaybackControls.tsx';
import * as Speech from 'expo-speech';
import { Audio } from 'expo-av';

jest.mock('expo-speech', () => ({ speak: jest.fn(), stop: jest.fn() }));
jest.mock('expo-av', () => ({
  Audio: { Sound: { createAsync: jest.fn(() => Promise.resolve({ sound: { playAsync: jest.fn() } })) } },
}));

describe('PlaybackControls', () => {
  it('calls TTS when Coach button is pressed', () => {
    const { getByTestId } = render(<PlaybackControls referenceText="Hello world" recordingUri={null} />);
    fireEvent.press(getByTestId('btn-coach'));
    expect(Speech.speak).toHaveBeenCalledWith('Hello world', expect.any(Object));
  });

  it('plays recording when You button is pressed', async () => {
    const { getByTestId } = render(<PlaybackControls referenceText="Hello world" recordingUri="file:///mock.wav" />);
    fireEvent.press(getByTestId('btn-you'));
    expect(Audio.Sound.createAsync).toHaveBeenCalledWith({ uri: 'file:///mock.wav' });
  });
});
