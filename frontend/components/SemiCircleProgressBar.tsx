/**
 * SemiCircleProgressBar renders a half-circle progress indicator with an overall score label.
 */
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { AnimatedCircularProgress } from 'react-native-circular-progress';

interface SemiCircleProgressBarProps {
  /** Score percentage between 0 and 100. */
  readonly score: number;
  /** Diameter of the full circle (half is shown). Defaults to 200. */
  readonly size?: number;
  /** Stroke width of the arc. Defaults to 14. */
  readonly strokeWidth?: number;
}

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
    <View style={[styles.container, { height: size / 2 + 15, justifyContent: 'flex-start', alignItems: 'center' }]}>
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
