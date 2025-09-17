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
    <View style={[styles.container, { height: size / 2 + 60, justifyContent: 'flex-start', alignItems: 'center'}]}>
      <AnimatedCircularProgress
        size={size}
        width={strokeWidth}
        fill={clampedScore}
        arcSweepAngle={180}        // Half circle
        rotation={270}             // 270 = starts from left, fills horizontally to right
        lineCap="round"
        tintColor={getProgressColor(clampedScore)}
        backgroundColor="#E0E0E0"
        duration={1000}
      >
        {() => (
          <View style={[styles.scoreContainer, { top: size * 0.15 }]}>
            <Text style={styles.scoreText}>{clampedScore.toFixed(1)} %</Text>
            <Text style={styles.label}>Overall Score</Text>
          </View>
        )}
      </AnimatedCircularProgress>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  scoreContainer: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#222',
  },
  label: {
    fontSize: 16,
    color: '#666',
    marginTop: 4,
  },
});
