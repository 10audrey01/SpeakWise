import React from 'react';
import { View, StyleSheet, TouchableOpacity, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface ArrowButtonProps {
  pressed?: boolean;
  isAtEnd?: boolean;
  style?: ViewStyle;
  onPress?: () => void;
}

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
