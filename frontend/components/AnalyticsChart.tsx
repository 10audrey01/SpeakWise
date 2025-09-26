import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { LineChart } from 'react-native-gifted-charts';

//const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
//const values = [27, 34, 46, 57, 39, 33, 28];
//const data = values.map((v, i) => ({ value: v, label: days[i] }));

interface ScoreVsDayCardProps {
  title: string;
  data: { value: number; label: string }[];
  color?: string;

}

const chartWidth = Dimensions.get('window').width - 64; // card padding

export default function ScoreVsDayCard({ 
  title, 
  data, 
  color, 
}: ScoreVsDayCardProps) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>{title}</Text>
        {/* rotated y-axis label */}
        <Text style={styles.yAxisLabel}>Percent (%)</Text>
        
        <View style={styles.chartWrapper}>
          <LineChart
            data={data}
            curved
            height={220}
            width={chartWidth - 40} // Reduced width to accommodate y-axis label
            thickness={6}
            color={color}
            hideDataPoints
            hideRules
            yAxisLabelSuffix="%"
            yAxisLabelWidth={35} // Reduced width
            noOfSections={5}
            maxValue={100}
            xAxisThickness={0}
            yAxisThickness={0}
            showVerticalLines
            verticalLinesColor="rgba(0,0,0,0.08)"
            pointerConfig={{
            pointerStripUptoDataPoint: true,
            pointerStripWidth: 0,
            strokeDashArray: [2, 5],
            pointerColor: '#0096C7',
            radius: 8,
            pointerLabelWidth: 100,
            pointerLabelHeight: 120,
            pointerLabelComponent: (items: { value: any }[]) => {
                const v = Math.round(items[0]?.value ?? 0);
                const text = `Average ${v}%`;
                // Calculate approximate width based on text length
                const textWidth = text.length * 8 + 20; // Rough calculation
                
                return (
                <View style={{
                    height: 24,
                    width: textWidth, // Dynamic width
                    backgroundColor: '#282C3E',
                    borderRadius: 4,
                    justifyContent: 'center',
                    alignItems: 'center',
                }}>
                    <Text style={{ color: 'white', fontWeight: '400', fontSize: 12 }}>
                    {text}
                    </Text>
                </View>
                );
            },
            }}
          />
      </View>

      <Text style={styles.xAxisLabel}>Day</Text>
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
  title: {
    fontSize: 22,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 6,
  },
  chartContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  chartWrapper: {
    flex: 1, // Take available space
  },
  xAxisLabel: {
    textAlign: 'center',
    color: '#777',
  },
  yAxisLabel: {
    color: '#777',
    fontSize: 12,
    marginRight: 4, // Reduced margin
    transform: [{ rotate: '-90deg' }],
    width: 60, // Fixed width for consistent positioning
    textAlign: 'center',
  }
});