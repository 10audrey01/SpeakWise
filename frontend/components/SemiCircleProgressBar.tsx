/**
 * SemiCircleProgressBar renders a half-circle progress indicator with an overall score label.
 */
import React from 'react';
import { View, Text } from 'react-native';
import { AnimatedCircularProgress } from 'react-native-circular-progress';

type SemiCircleProgressBarProps = {
  /** Score percentage between 0 and 100. */
  score: number;
  /** Diameter of the full circle (half is shown). Defaults to 200. */
  size?: number;
  /** Stroke width of the arc. Defaults to 14. */
  strokeWidth?: number;
};

export default function SemiCircleProgressBar({ score, size = 200, strokeWidth = 14 }: SemiCircleProgressBarProps) {
  const clampedScore = Math.max(0, Math.min(score, 100));

  // Colour decided based on score
  const getProgressColor = (score: number) => {
    if (score >= 90) return '#00FF00'; // Green
    if (score >= 80) return '#7FFF00'; // Light green
    if (score >= 70) return '#FF8000'; // Yellow
    if (score >= 60) return '#FF8000'; // Orange
    return '#FF0000'; // Red
  };

  return (
    <View className="items-center justify-start" style={{ height: size / 2 + 15 }}>
      <AnimatedCircularProgress
        size={size}
        width={strokeWidth}
        fill={clampedScore}
        arcSweepAngle={180}
        rotation={270}
        lineCap="round"
        tintColor={getProgressColor(clampedScore)}
        backgroundColor="#E0E0E0"
        duration={1000}
      >
        {() => (
          <View className="absolute items-center justify-center" style={{ top: size * 0.15 }}>
            <Text className="font-heading text-3xl">{clampedScore.toFixed(1)} %</Text>
            <Text className="mt-2 font-body text-lg text-gray-600">Overall Score</Text>
          </View>
        )}
      </AnimatedCircularProgress>
    </View>
  );
}
