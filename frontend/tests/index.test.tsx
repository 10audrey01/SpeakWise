import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { render } from '@testing-library/react-native';
import React from 'react';
import HomeScreen from '../app/(tabs)/index';

const Tab = createBottomTabNavigator();

describe('index', () => {
  it('renders the welcome message', () => {
    const { getByText } = render(
      <NavigationContainer>
        <Tab.Navigator>
          <Tab.Screen name="Test" component={HomeScreen} />
        </Tab.Navigator>
      </NavigationContainer>,
    );
    expect(getByText(/Welcome/i)).toBeTruthy();
  });
});
