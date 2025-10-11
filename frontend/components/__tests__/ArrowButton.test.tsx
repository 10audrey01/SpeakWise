import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { TouchableOpacity, View } from 'react-native';
import ArrowButton from '../ArrowButton';

// Silence the vector icon component
jest.mock('@expo/vector-icons', () => ({
  Ionicons: () => null,
}));

const getTouchable = (utils: ReturnType<typeof render>) =>
  utils.UNSAFE_getByType(TouchableOpacity);

describe('ArrowButton', () => {
  it('renders enabled and calls onPress (baseline)', () => {
    const onPress = jest.fn();
    const utils = render(<ArrowButton onPress={onPress} />);
    const touchable = getTouchable(utils);

    expect(touchable.props.disabled).toBeFalsy();
    fireEvent.press(touchable);
    expect(onPress).toHaveBeenCalled();
  });

  it('pressed=true does NOT disable the button (covers pressed branch)', () => {
    const onPress = jest.fn();
    const utils = render(<ArrowButton pressed onPress={onPress} />);
    const touchable = getTouchable(utils);

    expect(touchable.props.disabled).toBeFalsy();
    fireEvent.press(touchable);
    expect(onPress).toHaveBeenCalled();
  });

  it('isAtEnd=true disables the button (covers disabled branch)', () => {
    const onPress = jest.fn();
    const utils = render(<ArrowButton isAtEnd onPress={onPress} />);
    const touchable = getTouchable(utils);

    // Don’t call fireEvent.press here: testing-library will still invoke the handler.
    expect(touchable.props.disabled).toBe(true);
  });

  it('pressed & isAtEnd=true: disabled wins', () => {
    const onPress = jest.fn();
    const utils = render(<ArrowButton pressed isAtEnd onPress={onPress} />);
    const touchable = getTouchable(utils);

    // Just verify disabled; avoid pressing as above.
    expect(touchable.props.disabled).toBe(true);
  });
});
