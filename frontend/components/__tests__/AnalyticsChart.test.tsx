/*
  Test file: ScoreVsDayCard / AnalyticsChart
  Purpose: Validate that ScoreVsDayCard renders expected labels and
  forwards correct props to the underlying LineChart (react-native-gifted-charts).
  Also covers "see today" press (68–69, 141) and onScroll end detection (91–93).
*/

import React from 'react';
import { render, fireEvent, act } from '@testing-library/react-native';
import ScoreVsDayCard from '../AnalyticsChart';

// --- Mock gifted-charts safely (do not overwrite the .mock object) ---
jest.mock('react-native-gifted-charts', () => {
  const LineChart = jest.fn((props) => {
    // Provide a scrollRef with a spy so seeToday can call it
    if (props?.scrollRef) {
      props.scrollRef.current = {
        scrollToEnd: jest.fn(),
      };
    }
    (LineChart as any).__lastProps = props;
    return null;
  });
  return { LineChart };
});

const { LineChart } = require('react-native-gifted-charts');

// --- Mock ArrowButton to capture the isAtEnd prop reliably ---
jest.mock('../ArrowButton', () => {
  const React = require('react');
  const MockArrow = jest.fn(() => null);
  return { __esModule: true, default: MockArrow };
});

const ArrowButton = require('../ArrowButton').default;

describe('ScoreVsDayCard Component', () => {
  const sampleData = [
    { value: 27, label: 'Mon' },
    { value: 34, label: 'Tue' },
    { value: 46, label: 'Wed' },
  ];

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('renders the title and axis labels', () => {
    const { getByText } = render(
      <ScoreVsDayCard
        title="Average Score vs Day"
        data={sampleData}
        color="#5B8DEF"
        dateRange="7 Days"
        unit="Percent (%)"
      />,
    );

    expect(getByText('Average Score vs Day')).toBeTruthy();
    expect(getByText('Percent (%)')).toBeTruthy();
    expect(getByText('Day')).toBeTruthy();
  });

  it('passes key props to LineChart', () => {
    render(
      <ScoreVsDayCard title="Scores" data={sampleData} color="#123456" dateRange="7 Days" unit="Percent (%)" />,
    );

    expect(LineChart).toHaveBeenCalledTimes(1);
    const firstCallProps = (LineChart as jest.Mock).mock.calls[0][0];

    expect(firstCallProps.data).toEqual(sampleData);
    expect(firstCallProps.color).toBe('#123456');
    expect(firstCallProps.curved).toBe(true);
    expect(firstCallProps.hideDataPoints).toBe(true);
    expect(firstCallProps.hideRules).toBe(true);
    expect(firstCallProps.yAxisLabelSuffix).toBe('%');
    expect(firstCallProps.yAxisLabelWidth).toBe(35);
    expect(firstCallProps.noOfSections).toBe(3);
    const maxDataValue = Math.max(...sampleData.map((d) => d.value));
    const expectedMaxValue = Math.min(Math.ceil(maxDataValue + 10), 100);
    expect(firstCallProps.maxValue).toBe(expectedMaxValue);
    expect(firstCallProps.xAxisThickness).toBe(0);
    expect(firstCallProps.yAxisThickness).toBe(0);
    expect(firstCallProps.showVerticalLines).toBe(true);
    expect(firstCallProps.verticalLinesColor).toBe('rgba(0,0,0,0.08)');
  });

  it('renders dynamic pointer label content with correct percentage', () => {
    render(<ScoreVsDayCard title="Scores" data={sampleData} color="#123456" dateRange="7 Days" unit="Percent (%)" />);

    const firstCallProps = (LineChart as jest.Mock).mock.calls[0][0];
    expect(firstCallProps.pointerConfig).toBeTruthy();

    const { pointerLabelComponent } = firstCallProps.pointerConfig;
    const labelElement = pointerLabelComponent([{ value: 42 }]);
    const { getByText } = render(labelElement);
    expect(getByText('Average 42%')).toBeTruthy();
  });

  it('pressing the chevron triggers seeToday: scrollToEnd + ArrowButton gets isAtEnd=true (covers 68–69 & 141)', async () => {
    const { getByTestId } = render(
      <ScoreVsDayCard title="Scores" data={sampleData} color="#123456" dateRange="7 Days" unit="Percent (%)" />,
    );

    // Initial ArrowButton props (first render)
    const firstArrowProps = (ArrowButton as jest.Mock).mock.calls.slice(-1)[0][0];
    expect(firstArrowProps.isAtEnd).toBe(false);

    const props = (LineChart as jest.Mock).mock.calls[0][0];
    const scrollToEndMock = props.scrollRef.current.scrollToEnd as jest.Mock;

    const pressable = getByTestId('see-today');

    await act(async () => {
      fireEvent.press(pressable);
    });

    expect(scrollToEndMock).toHaveBeenCalled();

    // ArrowButton should receive isAtEnd=true on re-render
    const lastArrowProps = (ArrowButton as jest.Mock).mock.calls.slice(-1)[0][0];
    expect(lastArrowProps.isAtEnd).toBe(true);
  });

  it('onScroll updates isAtEnd depending on position (covers 91–93)', async () => {
    render(<ScoreVsDayCard title="Scores" data={sampleData} color="#123456" dateRange="7 Days" unit="Percent (%)" />);

    const props = (LineChart as jest.Mock).mock.calls[0][0];

    // Not at end
    await act(async () => {
      props.onScroll({
        nativeEvent: {
          contentOffset: { x: 10 },
          contentSize: { width: 500 },
          layoutMeasurement: { width: 300 },
        },
      });
    });
    let arrowProps = (ArrowButton as jest.Mock).mock.calls.slice(-1)[0][0];
    expect(arrowProps.isAtEnd).toBe(false);

    // At end: x >= width - layout - 10 => 500 - 300 - 10 = 190
    await act(async () => {
      props.onScroll({
        nativeEvent: {
          contentOffset: { x: 200 },
          contentSize: { width: 500 },
          layoutMeasurement: { width: 300 },
        },
      });
    });
    arrowProps = (ArrowButton as jest.Mock).mock.calls.slice(-1)[0][0];
    expect(arrowProps.isAtEnd).toBe(true);
  });
});
