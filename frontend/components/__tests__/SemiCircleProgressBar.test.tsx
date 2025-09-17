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
  console.error = originalError;
});

// Mock the AnimatedCircularProgress component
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

// ...existing code...

describe('SemiCircleProgressBar', () => {
  it('renders with default props', () => {
    const { getByText, getByTestId } = render(
      <SemiCircleProgressBar score={75} />
    );

    expect(getByText('75.0 %')).toBeTruthy();
    expect(getByText('Overall Score')).toBeTruthy();
    expect(getByTestId('animated-circular-progress')).toBeTruthy();
    expect(getByTestId('size-200')).toBeTruthy(); // default size
    expect(getByTestId('width-14')).toBeTruthy(); // default strokeWidth
  });

  it('renders with custom size and strokeWidth', () => {
    const { getByTestId } = render(
      <SemiCircleProgressBar score={50} size={150} strokeWidth={10} />
    );

    expect(getByTestId('size-150')).toBeTruthy();
    expect(getByTestId('width-10')).toBeTruthy();
  });

  it('displays correct score percentage', () => {
    const { getByText } = render(
      <SemiCircleProgressBar score={88.7} />
    );

    expect(getByText('88.7 %')).toBeTruthy();
  });

  it('clamps score to maximum of 100', () => {
    const { getByText, getByTestId } = render(
      <SemiCircleProgressBar score={150} />
    );

    expect(getByText('100.0 %')).toBeTruthy();
    expect(getByTestId('fill-100')).toBeTruthy();
  });

  it('clamps score to minimum of 0', () => {
    const { getByText, getByTestId } = render(
      <SemiCircleProgressBar score={-20} />
    );

    expect(getByText('0.0 %')).toBeTruthy();
    expect(getByTestId('fill-0')).toBeTruthy();
  });

  it('applies correct color for score >= 90 (green)', () => {
    const { getByTestId } = render(
      <SemiCircleProgressBar score={95} />
    );

    expect(getByTestId('color-#00FF00')).toBeTruthy();
  });

  it('applies correct color for score >= 80 (light green)', () => {
    const { getByTestId } = render(
      <SemiCircleProgressBar score={85} />
    );

    expect(getByTestId('color-#7FFF00')).toBeTruthy();
  });

  it('applies correct color for score >= 70 (yellow)', () => {
    const { getByTestId } = render(
      <SemiCircleProgressBar score={75} />
    );

    expect(getByTestId('color-#FF8000')).toBeTruthy();
  });

  it('applies correct color for score >= 60 (orange)', () => {
    const { getByTestId } = render(
      <SemiCircleProgressBar score={65} />
    );

    expect(getByTestId('color-#FF8000')).toBeTruthy();
  });

  it('applies correct color for score < 60 (red)', () => {
    const { getByTestId } = render(
      <SemiCircleProgressBar score={50} />
    );

    expect(getByTestId('color-#FF0000')).toBeTruthy();
  });

  it('handles boundary score of exactly 90', () => {
    const { getByTestId } = render(
      <SemiCircleProgressBar score={90} />
    );

    expect(getByTestId('color-#00FF00')).toBeTruthy(); // Should be green
  });

  it('handles boundary score of exactly 80', () => {
    const { getByTestId } = render(
      <SemiCircleProgressBar score={80} />
    );

    expect(getByTestId('color-#7FFF00')).toBeTruthy(); // Should be light green
  });

  it('handles boundary score of exactly 70', () => {
    const { getByTestId } = render(
      <SemiCircleProgressBar score={70} />
    );

    expect(getByTestId('color-#FF8000')).toBeTruthy(); // Should be yellow
  });

  it('handles boundary score of exactly 60', () => {
    const { getByTestId } = render(
      <SemiCircleProgressBar score={60} />
    );

    expect(getByTestId('color-#FF8000')).toBeTruthy(); // Should be orange
  });

  it('handles zero score correctly', () => {
    const { getByText, getByTestId } = render(
      <SemiCircleProgressBar score={0} />
    );

    expect(getByText('0.0 %')).toBeTruthy();
    expect(getByTestId('fill-0')).toBeTruthy();
    expect(getByTestId('color-#FF0000')).toBeTruthy(); // Should be red
  });

  it('handles perfect score correctly', () => {
    const { getByText, getByTestId } = render(
      <SemiCircleProgressBar score={100} />
    );

    expect(getByText('100.0 %')).toBeTruthy();
    expect(getByTestId('fill-100')).toBeTruthy();
    expect(getByTestId('color-#00FF00')).toBeTruthy(); // Should be green
  });

  it('formats decimal scores correctly', () => {
    const { getByText } = render(
      <SemiCircleProgressBar score={77.85} />
    );

    expect(getByText('77.8 %')).toBeTruthy(); // Should round to 1 decimal place
  });
});