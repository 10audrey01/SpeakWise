import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { AnimatedCircularProgress } from 'react-native-circular-progress';

interface SemiCircleProgressBarProps {
  score: number;
  size?: number;
  strokeWidth?: number;
}

export default function SemiCircleProgressBar({ score, size = 200, strokeWidth = 14 }: SemiCircleProgressBarProps) {
  const clampedScore = Math.max(0, Math.min(score, 100));

  // Get color based on score to match your design
  const getProgressColor = (score: number) => {
    if (score >= 90) return '#00FF00'; // Green
    if (score >= 80) return '#7FFF00'; // Light green
    if (score >= 70) return '#FF8000'; // Yellow
    if (score >= 60) return '#FF8000'; // Orange (like your 77.8%)
    return '#FF0000'; // Red
  };

  return (
    <View className="items-center justify-start" style={{ height: size / 2 + 15 }}>
      <AnimatedCircularProgress
        size={size}
        width={strokeWidth}
        fill={clampedScore}
        arcSweepAngle={180} // Half circle
        rotation={270} // 270 = starts from left, fills horizontally to right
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
