import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { act, fireEvent, render } from '@testing-library/react-native';
import React from 'react';
import HomeScreen from '../app/(tabs)/index';

const Tab = createBottomTabNavigator();

describe('index', () => {
  it('renders Analyse Speech button', () => {
    const { getByText } = render(
      <NavigationContainer>
        <Tab.Navigator>
          <Tab.Screen name="Test" component={HomeScreen} />
        </Tab.Navigator>
      </NavigationContainer>,
    );
    expect(getByText(/Analyse Speech/i)).toBeTruthy();
  });

  it('opens modal and shows loading when Analyse Speech is pressed', () => {
    const { getByText, queryByTestId } = render(
      <NavigationContainer>
        <Tab.Navigator>
          <Tab.Screen name="Test" component={HomeScreen} />
        </Tab.Navigator>
      </NavigationContainer>,
    );
    const button = getByText(/Analyse Speech/i);
    fireEvent.press(button);
    // Modal should be visible and loading should be true
    expect(queryByTestId('analysis-modal')).toBeTruthy();
    expect(queryByTestId('loading-indicator')).toBeTruthy();
  });

  it('shows next step after loading completes', async () => {
    jest.useFakeTimers();

    const { getByText, queryByTestId, findByTestId } = render(
      <NavigationContainer>
        <Tab.Navigator>
          <Tab.Screen name="Test" component={HomeScreen} />
        </Tab.Navigator>
      </NavigationContainer>,
    );
    const button = getByText(/Analyse Speech/i);
    fireEvent.press(button);

    // Wrap timer advancement in act
    await act(async () => {
      jest.runAllTimers();
    });

    await findByTestId('analysis-complete');
    expect(queryByTestId('analysis-complete')).toBeTruthy();

    jest.useRealTimers();
  });

  it('closes modal when onClose is called', () => {
    const { getByText, queryByTestId } = render(
      <NavigationContainer>
        <Tab.Navigator>
          <Tab.Screen name="Test" component={HomeScreen} />
        </Tab.Navigator>
      </NavigationContainer>,
    );
    const button = getByText(/Analyse Speech/i);
    fireEvent.press(button);
    // Simulate closing modal
    const closeButton = queryByTestId('close-modal');
    if (closeButton) {
      fireEvent.press(closeButton);
    }
    expect(queryByTestId('analysis-modal')).toBeNull();
  });
});
