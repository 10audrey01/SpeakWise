/**
 * ArrowButton is a circular button with a right-pointing arrow icon.
 * It supports pressed and disabled states with visual feedback.
 */

import React from 'react';
import { View, StyleSheet, TouchableOpacity, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

/**
 * Props for the ArrowButton component.
 *
 * @property pressed True if the button is currently pressed (for opacity effect).
 * @property isAtEnd True if the button is disabled (e.g. at the end of a sequence).
 * @property style Optional custom styles for the button container.
 * @property onPress Invoked when the button is pressed.
 */
type ArrowButtonProps = {
  pressed?: boolean;
  isAtEnd?: boolean;
  style?: ViewStyle;
  onPress?: () => void;
};

/**
 * UI for the circular arrow button.
 *
 * Responsibilities:
 * - Renders a circular button with a right-pointing arrow icon
 * - Manages pressed and disabled states with opacity changes
 *
 * @param props Component props
 * @returns React.ReactElement
 */
export default function ArrowButton({ pressed = false, isAtEnd = false, style, onPress }: ArrowButtonProps) {
  // Combine opacity logic: pressed takes 0.6, isAtEnd takes 0.3
  let opacity = 1;
  if (pressed) opacity = 0.6;
  if (isAtEnd) opacity = 0.3;

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7} disabled={isAtEnd}>
      <View style={[styles.arrowContainer, { opacity }, style]}>
        <Ionicons name="chevron-forward" size={32} color="white" />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  arrowContainer: {
    width: 56,
    minHeight: 56,
    borderRadius: 28,
    backgroundColor: '#F080A1',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
});
