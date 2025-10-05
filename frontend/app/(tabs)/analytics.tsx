import { ActivityIndicator, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Center } from '@/components/ui/center';
import { VStack } from '@/components/ui/vstack';
import useFeedbackHistory from '@/hooks/useFeedbackHistory';
import { GluestackUIProvider } from '@/components/ui/gluestack-ui-provider';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import CenteredCard from '@/components/CenteredCard';
import { calculateDailyFeedbackStats } from '@/utils/AnalyticsUtils';
import { useCallback, useEffect, useState } from 'react';
import { DailyFeedbackStats } from '@/types/feedbackHistoryData';
import { createConfirmationAlert } from '@/utils/ConfirmationAlertUtils';
import AnalyticsChart from '@/components/AnalyticsChart';
import RNPickerSelect from 'react-native-picker-select';
import { IconSymbol } from '@/components/ui/IconSymbol';

export default function AnalyticsScreen() {
  const insets = useSafeAreaInsets();
  const { feedbackData, loading, error, refetch } = useFeedbackHistory();
  const [dailyStats, setDailyStats] = useState<DailyFeedbackStats[]>([]);
  const [dateRange, setDateRange] = useState('7 Days');
  const [isPickerOpen, setIsPickerOpen] = useState(false);

  // TODO: Implement graphs (dailyStats currently a list of type DailyFeedbackStats)
  useEffect(() => {
    const dailyStats = feedbackData ? calculateDailyFeedbackStats(feedbackData) : [];
    setDailyStats(dailyStats);
    console.log('Daily Stats:', dailyStats);
  }, [feedbackData]);

  // Fetch data every time the analytics page comes into focus to ensure up-to-date info without manual refresh
  useFocusEffect(
    useCallback(() => {
      refetch();
    }, []),
  );

  const errorFetchingDataAlert = () =>
    createConfirmationAlert({
      title: 'Error Fetching Data',
      message: 'There was an error fetching your data. Please try again.',
      confirmText: 'Try Again',
      cancelText: 'Go Back',
      onConfirm: refetch,
      onCancel: () => {},
    });

  // Prepare chart data from dailyStats
  const prepareChartData = (
    stats: DailyFeedbackStats[],
    dataKey: keyof DailyFeedbackStats,
    now: Date = new Date(), // injectable clock for tests
  ) => {
    // Normalize date -> yyyy-mm-dd string for consistent comparison
    const toKey = (d: Date) => d.toISOString().slice(0, 10);

    // Index stat by date
    const statMap: Record<string, number> = {};
    for (const s of stats) {
      const key = toKey(s.date);
      const value = s[dataKey];
      statMap[key] = Number(value);
    }

    // Generate the past 28 days (including today)
    const result = [];
    for (let i = 27; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const key = toKey(d);

      result.push({
        label: i === 0 ? 'Today' : `${d.getDate()}/${d.getMonth() + 1}`,
        value: statMap[key] ?? 0,
      });
    }
    return result;
  };

  // Watch for updates to error state from useFeedbackHistory
  useEffect(() => {
    if (!loading && error) {
      errorFetchingDataAlert();
    }
  }, [loading, error]);

  return (
    <GluestackUIProvider>
      {loading ? (
        <CenteredCard centerStyle="flex-1">
          <Text className="text-center font-heading text-3xl">Fetching your feedback...</Text>
          <ActivityIndicator size={48} color="gray" className="mt-4" testID="loading-indicator" />
        </CenteredCard>
      ) : (
        // Main content
        <ScrollView className="flex-1 bg-white" contentContainerStyle={{ paddingTop: 160, paddingBottom: 100 }}>
          <View style={[styles.circlesContainer, { top: insets.top + 75, left: insets.left }]}>
            <View style={styles.circleOne} />
            <View style={styles.circleTwo} />
          </View>
          <Center>
            <VStack space="sm" className="items-center">
              <Text className="text-center font-heading text-3xl">Performance</Text>
              <Text className="text-medium text-center font-heading text-gray-900">
                View your performance over time
              </Text>
            </VStack>
            <View
              className="rounded-xl"
              style={{
                width: 140,
                flexDirection: 'row',
                justifyContent: 'center',
                marginTop: 10,
                backgroundColor: '#F880A1',
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.25,
                shadowRadius: 3.84,
                elevation: 5,
                opacity: Platform.OS === 'ios' && isPickerOpen ? 0.6 : 1,
              }}
            >
              <RNPickerSelect
                onValueChange={(itemValue) => setDateRange(itemValue)}
                onOpen={() => {
                  setIsPickerOpen(true);
                }}
                onClose={() => {
                  setIsPickerOpen(false);
                }}
                items={[
                  { label: 'Last 7 Days', value: '7 Days' },
                  { label: 'Last 14 Days', value: '14 Days' },
                  { label: 'Last 21 Days', value: '21 Days' },
                  { label: 'Last 28 Days', value: '28 Days' },
                ]}
                itemKey={dateRange}
                value={dateRange}
                placeholder={{ label: 'Select Statistic Range', value: dateRange }}
              >
                <View className="w-[120px] flex-row items-center justify-between py-2">
                  <Text className="text-body ml-2 text-black">Last {dateRange}</Text>
                  <IconSymbol name={'chevron.down'} size={24} color={'black'} style={{ marginLeft: 8 }} />
                </View>
              </RNPickerSelect>
            </View>
          </Center>
          <AnalyticsChart
            title={'Average Score vs Day'}
            data={prepareChartData(dailyStats, 'averageScore')}
            color={'#512888'}
            dateRange={dateRange}
            unit="Percent (%)"
          ></AnalyticsChart>
          <AnalyticsChart
            title={'Average Issues vs Day'}
            data={prepareChartData(dailyStats, 'averagePotentialIssues')}
            color={'#F880A1'}
            dateRange={dateRange}
            unit="Issues"
            roundToDigits={1}
          ></AnalyticsChart>
          <AnalyticsChart
            title={'Average Errors vs Day'}
            data={prepareChartData(dailyStats, 'averagePhonemeErrors')}
            color={'#FFCC01'}
            dateRange={dateRange}
            unit="Errors"
            roundToDigits={1}
          ></AnalyticsChart>
        </ScrollView>
      )}
    </GluestackUIProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: 'white',
  },
  circlesContainer: {
    position: 'absolute',
    zIndex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  circleOne: {
    width: 204,
    height: 192,
    borderRadius: 100,
    backgroundColor: '#F74C7A',
    opacity: 0.7,
    position: 'absolute',
    top: -115,
    left: -100,
  },
  circleTwo: {
    width: 204,
    height: 192,
    borderRadius: 100,
    backgroundColor: '#F74C7A',
    opacity: 0.7,
    position: 'absolute',
    top: -210,
    left: -35,
  },
});
