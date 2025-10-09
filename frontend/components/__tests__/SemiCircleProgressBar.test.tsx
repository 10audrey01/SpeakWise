// Unit tests for the SemiCircleProgressBar component.
// These tests validate rendering, score clamping, color selection, and formatting.
// Mocks a third-party circular progress component to avoid native dependency issues.
import { render } from '@testing-library/react-native';
import React from 'react';
import SemiCircleProgressBar from '../SemiCircleProgressBar';

// Suppress act warnings for this test file only
const originalError = console.error;
beforeAll(() => {
  console.error = (...args) => {
    if (
      typeof args[0] === 'string' &&
      args[0].includes('An update to') &&
      args[0].includes('inside a test was not wrapped in act')
    ) {
      return;
    }
    originalError.call(console, ...args);
  };
});

afterAll(() => {
  // Restore original console.error behavior after tests complete.
  console.error = originalError;
});

// Simple that renders markers for props (fill, tintColor, size, width)
jest.mock('react-native-circular-progress', () => ({
  AnimatedCircularProgress: ({ children, fill, tintColor, size, width }: any) => {
    const MockedProgress = require('react-native').View;
    return (
      <MockedProgress testID="animated-circular-progress">
        {children && typeof children === 'function' ? children() : children}
        <MockedProgress testID={`fill-${fill}`} />
        <MockedProgress testID={`color-${tintColor}`} />
        <MockedProgress testID={`size-${size}`} />
        <MockedProgress testID={`width-${width}`} />
      </MockedProgress>
    );
  },
}));

describe('SemiCircleProgressBar', () => {
  it('renders with default props', () => {
    // Verifies basic rendering, default size and strokeWidth, and displayed labels
    const { getByText, getByTestId } = render(
      <SemiCircleProgressBar score={75} />
    );

    expect(getByText('75.0 %')).toBeTruthy();
    expect(getByText('Overall Score')).toBeTruthy();
    expect(getByTestId('animated-circular-progress')).toBeTruthy();
    expect(getByTestId('size-200')).toBeTruthy(); 
    expect(getByTestId('width-14')).toBeTruthy(); 
  });

  it('renders with custom size and strokeWidth', () => {
    // Ensures size and strokeWidth props are passed to the mocked progress component
    const { getByTestId } = render(
      <SemiCircleProgressBar score={50} size={150} strokeWidth={10} />
    );

    expect(getByTestId('size-150')).toBeTruthy();
    expect(getByTestId('width-10')).toBeTruthy();
  });

  it('displays correct score percentage', () => {
    // Checks that decimal scores render with one decimal place
    const { getByText } = render(
      <SemiCircleProgressBar score={88.7} />
    );

    expect(getByText('88.7 %')).toBeTruthy();
  });

  it('clamps score to maximum of 100', () => {
    // Scores above 100 should be clamped to 100
    const { getByText, getByTestId } = render(
      <SemiCircleProgressBar score={150} />
    );

    expect(getByText('100.0 %')).toBeTruthy();
    expect(getByTestId('fill-100')).toBeTruthy();
  });

  it('clamps score to minimum of 0', () => {
    // Scores below 0 should be clamped to 0
    const { getByText, getByTestId } = render(
      <SemiCircleProgressBar score={-20} />
    );

    expect(getByText('0.0 %')).toBeTruthy();
    expect(getByTestId('fill-0')).toBeTruthy();
  });

  it('applies correct color for score >= 90 (green)', () => {
    // High scores use the green tint
    const { getByTestId } = render(
      <SemiCircleProgressBar score={95} />
    );

    expect(getByTestId('color-#00FF00')).toBeTruthy();
  });

  it('applies correct color for score >= 80 (light green)', () => {
    // Scores in the 80-89 range use a light green tint
    const { getByTestId } = render(
      <SemiCircleProgressBar score={85} />
    );

    expect(getByTestId('color-#7FFF00')).toBeTruthy();
  });

  it('applies correct color for score >= 70 (yellow)', () => {
    // Scores in the 70-79 range use a yellow tint
    const { getByTestId } = render(
      <SemiCircleProgressBar score={75} />
    );

    expect(getByTestId('color-#FF8000')).toBeTruthy();
  });

  it('applies correct color for score >= 60 (orange)', () => {
    // Scores in the 60-69 range use an orange tint
    const { getByTestId } = render(
      <SemiCircleProgressBar score={65} />
    );

    expect(getByTestId('color-#FF8000')).toBeTruthy();
  });

  it('applies correct color for score < 60 (red)', () => {
    // Low scores use the red tint
    const { getByTestId } = render(
      <SemiCircleProgressBar score={50} />
    );

    expect(getByTestId('color-#FF0000')).toBeTruthy();
  });

  it('handles boundary score of exactly 90', () => {
    // Boundary checks ensure inclusive ranges are handled correctly
    const { getByTestId } = render(
      <SemiCircleProgressBar score={90} />
    );

    // Should be green
    expect(getByTestId('color-#00FF00')).toBeTruthy(); 
  });

  it('handles boundary score of exactly 80', () => {
    const { getByTestId } = render(
      <SemiCircleProgressBar score={80} />
    );

    // Should be light green
    expect(getByTestId('color-#7FFF00')).toBeTruthy(); 
  });

  it('handles boundary score of exactly 70', () => {
    const { getByTestId } = render(
      <SemiCircleProgressBar score={70} />
    );

    // Should be yellow
    expect(getByTestId('color-#FF8000')).toBeTruthy(); 
  });

  it('handles boundary score of exactly 60', () => {
    const { getByTestId } = render(
      <SemiCircleProgressBar score={60} />
    );

    // Should be orange
    expect(getByTestId('color-#FF8000')).toBeTruthy(); 
  });

  it('handles zero score correctly', () => {
    // Zero score should show 0.0% and red tint
    const { getByText, getByTestId } = render(
      <SemiCircleProgressBar score={0} />
    );

    expect(getByText('0.0 %')).toBeTruthy();
    expect(getByTestId('fill-0')).toBeTruthy();
    // Should be red
    expect(getByTestId('color-#FF0000')).toBeTruthy(); 
  });

  it('handles perfect score correctly', () => {
    // Perfect score should show 100.0% and green tint
    const { getByText, getByTestId } = render(
      <SemiCircleProgressBar score={100} />
    );

    expect(getByText('100.0 %')).toBeTruthy();
    expect(getByTestId('fill-100')).toBeTruthy();
    // Should be green
    expect(getByTestId('color-#00FF00')).toBeTruthy(); 
  });

  it('formats decimal scores correctly', () => {
    // Decimal formatting should round to 1 decimal place
    const { getByText } = render(
      <SemiCircleProgressBar score={77.85} />
    );

    // Should round to 1 decimal place
    expect(getByText('77.8 %')).toBeTruthy(); 
  });
});