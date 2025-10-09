/**
 * BackgroundCircles renders decorative circles in the background.
 */
import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';

/**
 * Type for positioning a circle.
 */
type CirclePosition = {
  top?: number;
  right?: number;
  left?: number;
};

/**
 * Optional props for the BackgroundCircles component.
 *
 * @property style Custom styles for the modal container.
 * @property circleColor Color of the circles (default: '#F74C7AB2').
 * @property circleOnePosition Position overrides for the first circle.
 * @property circleTwoPosition Position overrides for the second circle.
 */
type BackgroundCirclesProps = {
  style?: ViewStyle;
  circleColor?: string;
  circleOnePosition?: CirclePosition;
  circleTwoPosition?: CirclePosition;
};

/**
 * BackgroundCircles renders decorative circles in the background.
 *
 * Responsibilities:
 * - Renders two circles in the background with customizable positions and colors.
 *
 * @param props Component props
 * @returns React.ReactElement
 */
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
