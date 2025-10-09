/**
 * ScoreVsDayCard renders a line chart showing average scores over days.
 * It supports scrolling to the latest data point and displays a custom pointer label.
 */
import { Ionicons } from '@expo/vector-icons';
import React, { useRef, useState } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { LineChart } from 'react-native-gifted-charts';

/**
 * Props for {@link ScoreVsDayCard}.
 *
 * @property title Title displayed above the chart.
 * @property data Array of points with numeric value and day label (x-axis).
 * @property color Optional line color used by the chart.
 * @property dateRange A string like "7 days" used to filter recent data.
 * @property unit Unit label used on the axes and in pointer labels (e.g., "Percent (%)").
 * @property roundToDigits Optional rounding precision for pointer values.
 */
interface ScoreVsDayCardProps {
  readonly title: string;
  readonly data: ReadonlyArray<{ value: number; label: string }>;
  readonly color?: string;
  readonly dateRange: string;
  readonly unit: string;
  readonly roundToDigits?: number;
}

type PointerItems = { value: number }[];

/**
 * External pointer label renderer to avoid re-creating JSX-heavy functions inline.
 */
function PointerLabel({ items, unit, roundToDigits }: { items: PointerItems; unit: string; roundToDigits?: number }) {
  const first = items?.[0]?.value ?? 0;
  const digits = roundToDigits ?? 2;
  const v = Number(Number(first).toFixed(digits));
  const text = `Average ${v}${unit === 'Percent (%)' ? '%' : ''}`;
  const textWidth = text.length * 8; // Rough calculation
  return (
    <View
      style={{
        height: 24,
        width: textWidth,
        backgroundColor: '#000000',
        borderRadius: 4,
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      <Text style={{ color: 'white', fontWeight: '400', fontSize: 12 }}>{text}</Text>
    </View>
  );
}

/**
 * Line chart card for score vs day with a scroll-to-today affordance.
 *
 * @param props Component props
 * @returns React.ReactElement
 */
export default function ScoreVsDayCard({ title, data, color, dateRange, unit, roundToDigits }: ScoreVsDayCardProps) {
  const ref = useRef<any>(null);
  const [isAtEnd, setIsAtEnd] = useState<boolean>(false);

  /** Scrolls the chart to the latest data point and disables the chevron button. */
  const seeToday = () => {
    ref.current?.scrollToEnd();
    setIsAtEnd(true);
  };
  // Filter data based on selected date range
  /**
   * Filters the input data for the trailing window derived from `dateRange`.
   * Expects `dateRange` in the form "<days> ..." (e.g., "7 days").
   */
  const getFilteredData = () => {
    const days = parseInt(dateRange.split(' ')[0]);
    return data.slice(-days);
  };

  const filteredData = getFilteredData();
  const maxDataValue = Math.max(...filteredData.map((item) => item.value));
  // Set max value with some padding
  const maxValue = Math.min(Math.ceil(maxDataValue + 10), 100);

  // Handle scroll to detect if at the end to disable the scroll button
  /**
   * Updates `isAtEnd` based on content scroll position to control the chevron opacity/disabled state.
   */
  const handleScroll = (event: any) => {
    const { contentOffset, contentSize, layoutMeasurement } = event.nativeEvent;
    const isEnd = contentOffset.x >= contentSize.width - layoutMeasurement.width - 10;
    setIsAtEnd(isEnd);
  };

  return (
    <View style={styles.card}>
      <Text className="mb-8 text-center font-heading text-2xl">{title}</Text>
      {/* rotated y-axis label */}
      <View style={styles.chartContainer}>
        <View style={styles.yAxisContainer}>
          <Text className="text-1xl text-center font-body" style={styles.yAxisLabel}>
            {unit}
          </Text>
        </View>
        <View style={styles.chartWrapper}>
          <LineChart
            data={filteredData}
            scrollRef={ref}
            showScrollIndicator
            curved
            thickness={6}
            color={color}
            hideDataPoints
            hideRules
            yAxisLabelSuffix={unit === 'Percent (%)' ? '%' : ''}
            yAxisLabelWidth={35}
            noOfSections={3}
            maxValue={maxValue}
            xAxisThickness={0}
            yAxisThickness={0}
            showVerticalLines
            onScroll={handleScroll}
            verticalLinesColor="rgba(0,0,0,0.08)"
            roundToDigits={roundToDigits ?? 0}
            showFractionalValues={roundToDigits !== undefined && roundToDigits > 0}
            pointerConfig={{
              pointerStripUptoDataPoint: true,
              activatePointersOnLongPress: true,
              autoAdjustPointerLabelPosition: true,
              showPointerStrip: false,
              strokeDashArray: [2, 5],
              pointerColor: '#0096C7',
              radius: 7,
              pointerLabelWidth: 100,
              pointerLabelHeight: 120,
              pointerLabelComponent: (items: PointerItems) => (
                <PointerLabel items={items} unit={unit} roundToDigits={roundToDigits} />
              ),
            }}
          />
        </View>
        <Pressable disabled={isAtEnd} onPress={() => seeToday()}>
          {({ pressed }) => (
            <View style={[styles.arrowContainer, { opacity: pressed ? 0.6 : 1 }, { opacity: isAtEnd ? 0.3 : 1 }]}>
              <Ionicons name="chevron-forward" size={32} color="white" />
            </View>
          )}
        </Pressable>
      </View>
      <Text className="text-1xl text-center font-body" style={styles.xAxisLabel}>
        Day
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 24,
    marginVertical: 18,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,
  },
  chartContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  chartWrapper: {
    flex: 1, 
    marginRight: 10,
  },
  xAxisLabel: {
    color: '#777',
    marginTop: 8,
  },
  yAxisLabel: {
    color: '#777',
    height: 20,
    width: 150,
    marginLeft: -10,
    transform: [{ rotate: '-90deg' }],
  },
  yAxisContainer: {
    alignItems: 'center', 
    overflow: 'visible',
    width: 30, 
    marginLeft: 0,
    paddingLeft: 0,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  arrowContainer: {
    width: 56,
    minHeight: 56,
    borderRadius: 28,
    backgroundColor: '#F080A1',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
});
