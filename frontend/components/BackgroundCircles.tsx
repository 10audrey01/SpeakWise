import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';

interface CirclePosition {
  top?: number;
  right?: number;
  left?: number;
}

interface BackgroundCirclesProps {
  // optional props to customize the circles
  style?: ViewStyle;
  circleColor?: string;
  circleOnePosition?: CirclePosition;
  circleTwoPosition?: CirclePosition;
}

export default function BackgroundCircles({
  style,
  circleColor = '#F74C7AB2',
  circleOnePosition = {},
  circleTwoPosition = {},
}: BackgroundCirclesProps) {
  return (
    <View style={[styles.circlesContainer, style]}>
      <View style={[styles.circleOne, { backgroundColor: circleColor }, circleOnePosition]} />
      <View style={[styles.circleTwo, { backgroundColor: circleColor }, circleTwoPosition]} />
    </View>
  );
}

const styles = StyleSheet.create({
  circlesContainer: {
    position: 'absolute',
    zIndex: -1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  circleOne: {
    width: 204,
    height: 192,
    borderRadius: 100,
    position: 'absolute',
    top: -220,
    right: -140,
  },
  circleTwo: {
    width: 204,
    height: 192,
    borderRadius: 100,
    position: 'absolute',
    top: -280,
    right: -45,
  },
});
