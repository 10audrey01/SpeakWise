/**
 * ScoreVsDayCard renders a line chart showing average scores over days.
 * It supports scrolling to the latest data point and displays a custom pointer label.
 */
import React, { useRef, useState } from 'react';
import { View, Text, StyleSheet, Pressable, PixelRatio, Platform } from 'react-native';
import { LineChart } from 'react-native-gifted-charts';
import ArrowButton from './ArrowButton';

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
type ScoreVsDayCardProps = {
  title: string;
  data: { value: number; label: string }[];
  color?: string;
  dateRange: string;
  unit: string;
  roundToDigits?: number;
};

type PointerItems = { value: number }[];

/**
 * External pointer label renderer to avoid re-creating JSX-heavy functions inline.
 */
function PointerLabel({ items, unit, roundToDigits }: { items: PointerItems; unit: string; roundToDigits?: number }) {
  const first = items?.[0]?.value ?? 0;
  const digits = roundToDigits ?? 2;
  const v = Number(Number(first).toFixed(digits));
  const text = `${v}${unit === 'Percent (%)' ? '%' : ''}`;
  return (
    <View className="items-center rounded-md bg-black shadow-md">
      <Text className="font-medium text-base text-white">{text}</Text>
    </View>
  );
}

// Font size for axis labels, fixed at all times to avoid clipping
const baseFont = 16;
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
    <View className="mx-6 my-[18px] rounded-2xl bg-white p-4" style={styles.card}>
      <Text className="mb-8 text-center font-heading text-2xl">{title}</Text>
      {/* rotated y-axis label */}
      <View className="flex-row items-center">
        <View className="w-30 w-8 mr-[16px] items-center -rotate-90 overflow-visible">
          <Text className="w-[200px] text-center font-body text-base text-[#777]">{unit}</Text>
        </View>
        <View className="mr-8 flex-1">
          <LineChart
            data={filteredData}
            scrollRef={ref}
            showScrollIndicator
            thickness={6}
            color={color}
            hideDataPoints
            hideRules
            yAxisLabelSuffix={unit === 'Percent (%)' ? '%' : ''}
            xAxisLabelsVerticalShift={10}
            yAxisTextStyle={{
              // keep font size consistent regardless of user settings to avoid clipping
              fontSize: baseFont / PixelRatio.getFontScale(),
            }}
            xAxisLabelTextStyle={{
              fontSize: baseFont / PixelRatio.getFontScale(),
              transform: [{ rotate: '-45deg' }],
            }}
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
        <Pressable testID="see-today" disabled={isAtEnd} onPress={() => seeToday()}>
          {({ pressed }) => <ArrowButton pressed={pressed} isAtEnd={isAtEnd} onPress={() => seeToday()} />}
        </Pressable>
      </View>
      <Text className="mt-8 text-center font-body text-base text-gray-500">Day</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    // iOS shadow
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    // Android elevation
    elevation: 4,
  },
});
