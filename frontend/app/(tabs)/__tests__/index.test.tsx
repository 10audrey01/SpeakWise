import { render, fireEvent } from '@testing-library/react-native';
import React from 'react';

const mockCategoryName = 'Test Category';

// Mock the usePrompts hook
jest.mock('@/hooks/usePrompts', () => ({
  __esModule: true,
  default: jest.fn(() => ({
    promptData: [
      {
        name: mockCategoryName,
        prompts: ['Test prompt 1', 'Test prompt 2'],
      },
    ],
    loading: false,
    error: null,
    refetch: jest.fn(),
  })),
}));

import HomeScreen from '../index';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

const Tab = createBottomTabNavigator();

jest.mock('expo-av', () => ({
  Audio: {
    Sound: {
      createAsync: jest.fn(() =>
        Promise.resolve({ sound: { playAsync: jest.fn(), unloadAsync: jest.fn(), stopAsync: jest.fn() } }),
      ),
    },
    setAudioModeAsync: jest.fn(),
  },
}));

jest.mock('expo-audio', () => ({
  __esModule: true,
  useAudioRecorder: jest.fn(() => ({
    prepareToRecordAsync: jest.fn(),
    record: jest.fn(),
    stop: jest.fn(),
    uri: 'file:///mock.wav',
  })),
  useAudioRecorderState: jest.fn(() => ({
    isRecording: false,
    isPrepared: true,
    isRecordingAvailable: true,
    recordingDuration: 1000,
  })),
  AudioModule: { requestRecordingPermissionsAsync: jest.fn(() => Promise.resolve({ granted: true })) },
  setAudioModeAsync: jest.fn(),
  RecordingPresets: { HIGH_QUALITY: {} },
}));

describe('HomeScreen', () => {
  it('renders category button', () => {
    const { getByText } = render(
      <NavigationContainer>
        <Tab.Navigator>
          <Tab.Screen name="Test" component={HomeScreen} />
        </Tab.Navigator>
      </NavigationContainer>,
    );
    expect(getByText(new RegExp(mockCategoryName, 'i'))).toBeTruthy();
  });

  it('opens modal when category button is pressed', () => {
    const { getByText, queryByTestId } = render(
      <NavigationContainer>
        <Tab.Navigator>
          <Tab.Screen name="Test" component={HomeScreen} />
        </Tab.Navigator>
      </NavigationContainer>,
    );
    expect(queryByTestId('analysis-modal')).toBeNull();
    fireEvent.press(getByText(new RegExp(mockCategoryName, 'i')));
    expect(queryByTestId('analysis-modal')).toBeTruthy();
  });

  it('closes modal when onClose is called', async () => {
    const { getByText, queryByTestId, getByTestId, findByText } = render(
      <NavigationContainer>
        <Tab.Navigator>
          <Tab.Screen name="Test" component={HomeScreen} />
        </Tab.Navigator>
      </NavigationContainer>,
    );
    fireEvent.press(getByText(new RegExp(mockCategoryName, 'i')));
    expect(queryByTestId('analysis-modal')).toBeTruthy();
    fireEvent.press(getByTestId('close-modal'));
    await findByText('Confirm');
    fireEvent.press(getByText('Confirm'));
    expect(queryByTestId('analysis-modal')).toBeNull();
  });
});
