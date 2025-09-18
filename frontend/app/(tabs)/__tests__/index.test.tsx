import { render, fireEvent } from '@testing-library/react-native';
import React from 'react';

// Mock the usePrompts hook
jest.mock('@/hooks/usePrompts', () => ({
  __esModule: true,
  default: jest.fn(() => ({
    promptData: [
      {
        name: 'Test Category',
        prompts: ['Test prompt 1', 'Test prompt 2']
      }
    ],
    loading: false,
    error: null,
    refetch: jest.fn()
  }))
}));

import HomeScreen from '../index';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

const Tab = createBottomTabNavigator();

describe('HomeScreen', () => {
  it('renders Open Modal button', () => {
    const { getByText } = render(
      <NavigationContainer>
        <Tab.Navigator>
          <Tab.Screen name="Test" component={HomeScreen} />
        </Tab.Navigator>
      </NavigationContainer>,
    );
    expect(getByText(/Open Modal/i)).toBeTruthy();
  });

  it('opens modal when button is pressed', () => {
    const { getByText, queryByTestId } = render(
      <NavigationContainer>
        <Tab.Navigator>
          <Tab.Screen name="Test" component={HomeScreen} />
        </Tab.Navigator>
      </NavigationContainer>,
    );
    expect(queryByTestId('analysis-modal')).toBeNull();
    fireEvent.press(getByText(/Open Modal/i));
    expect(queryByTestId('analysis-modal')).toBeTruthy();
  });

  it('closes modal when onClose is called', () => {
    const { getByText, queryByTestId, getByTestId } = render(
      <NavigationContainer>
        <Tab.Navigator>
          <Tab.Screen name="Test" component={HomeScreen} />
        </Tab.Navigator>
      </NavigationContainer>,
    );
    fireEvent.press(getByText(/Open Modal/i));
    expect(queryByTestId('analysis-modal')).toBeTruthy();
    fireEvent.press(getByTestId('close-modal'));
    fireEvent.press(getByText('Confirm'));
    expect(queryByTestId('analysis-modal')).toBeNull();
  });
});
