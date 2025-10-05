import { Ionicons } from '@expo/vector-icons';
import React, { useRef, useState } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { LineChart } from 'react-native-gifted-charts';

interface ScoreVsDayCardProps {
  title: string;
  data: { value: number; label: string }[];
  color?: string;
  dateRange: string;
  unit: string;
  roundToDigits?: number;
}

export default function ScoreVsDayCard({ title, data, color, dateRange, unit, roundToDigits }: ScoreVsDayCardProps) {
  const ref = useRef<any>(null);
  const [isAtEnd, setIsAtEnd] = useState<boolean>(false);

  const seeToday = () => {
    ref.current?.scrollToEnd();
    setIsAtEnd(true);
  };
  // Filter data based on selected date range
  const getFilteredData = () => {
    const days = parseInt(dateRange.split(' ')[0]);
    return data.slice(-days);
  };

  const filteredData = getFilteredData();
  const maxDataValue = Math.max(...filteredData.map((item) => item.value));
  // Set max value with some padding
  const maxValue = Math.min(Math.ceil(maxDataValue + 10), 100);

  // Handle scroll to detect if at the end to disable the scroll button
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
              pointerLabelComponent: (items: { value: any }[]) => {
                const v = Number(items[0]?.value?.toFixed(2) ?? 0);
                const text = `Average ${v}${unit === 'Percent (%)' ? '%' : ''}`;
                // Calculate approximate width based on text length
                const textWidth = text.length * 8; // Rough calculation
                return (
                  <View
                    style={{
                      height: 24,
                      width: textWidth, // Dynamic width
                      backgroundColor: '#000000',
                      borderRadius: 4,
                      justifyContent: 'center',
                      alignItems: 'center',
                    }}
                  >
                    <Text style={{ color: 'white', fontWeight: '400', fontSize: 12 }}>{text}</Text>
                  </View>
                );
              },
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
    // iOS shadow
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    // Android elevation
    elevation: 4,
  },
  chartContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  chartWrapper: {
    flex: 1, // Take available space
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
    alignItems: 'center', // centers rotated text in this column
    overflow: 'visible',
    width: 30, // Reduced width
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
