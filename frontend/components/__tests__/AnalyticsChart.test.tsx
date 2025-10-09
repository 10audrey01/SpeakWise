/*
  Test file: ScoreVsDayCard / AnalyticsChart
  Purpose: Validate that ScoreVsDayCard renders expected labels and
  forwards correct props to the underlying LineChart (react-native-gifted-charts).
  These tests focus on rendering of axis labels, passed chart props, and the
  dynamic pointer label renderer.
*/

import React from 'react';
import { render } from '@testing-library/react-native';
import ScoreVsDayCard from '../AnalyticsChart';

// Safe mock for gifted-charts (no out-of-scope refs)
jest.mock('react-native-gifted-charts', () => {
  const React = require('react');
  return {
    LineChart: jest.fn(() => null),
  };
});

const { LineChart } = require('react-native-gifted-charts');

describe('ScoreVsDayCard Component', () => {
  // sampleData is reused across several tests to keep assertions stable
  const sampleData = [
    { value: 27, label: 'Mon' },
    { value: 34, label: 'Tue' },
    { value: 46, label: 'Wed' },
  ];

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('renders the title and axis labels', () => {
    // Verify visible text elements: title, y-axis unit and x-axis label
    const { getByText } = render(
      <ScoreVsDayCard title="Average Score vs Day" data={sampleData} color="#5B8DEF" dateRange='7 Days' unit="Percent (%)"/>
    );

    expect(getByText('Average Score vs Day')).toBeTruthy();
    expect(getByText('Percent (%)')).toBeTruthy(); 
    expect(getByText('Day')).toBeTruthy();         
  });

  it('passes key props to LineChart', () => {
    // Ensure props that control appearance and sizing are forwarded correctly
    render(<ScoreVsDayCard title="Scores" data={sampleData} color="#123456" dateRange='7 Days' unit="Percent (%)"/>);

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
    const maxDataValue = Math.max(...sampleData.map(d => d.value));
    const expectedMaxValue = Math.min(Math.ceil(maxDataValue + 10), 100);
    expect(firstCallProps.maxValue).toBe(expectedMaxValue);
    expect(firstCallProps.xAxisThickness).toBe(0);
    expect(firstCallProps.yAxisThickness).toBe(0);
    expect(firstCallProps.showVerticalLines).toBe(true);
    expect(firstCallProps.verticalLinesColor).toBe('rgba(0,0,0,0.08)');
  });

  it('renders dynamic pointer label content with correct percentage', () => {
    // Pointer label is a renderer — simulate gifted-charts calling it with a point
    render(<ScoreVsDayCard title="Scores" data={sampleData} color="#123456" dateRange='7 Days' unit="Percent (%)"/>);

    const firstCallProps = (LineChart as jest.Mock).mock.calls[0][0];
    expect(firstCallProps.pointerConfig).toBeTruthy();

    const { pointerLabelComponent } = firstCallProps.pointerConfig;
    // Simulate gifted-charts calling the render function with a data point
    const labelElement = pointerLabelComponent([{ value: 42 }]);

    // Render the returned element and assert its text content
    const { getByText } = render(labelElement);
    expect(getByText('Average 42%')).toBeTruthy();
  });
});
