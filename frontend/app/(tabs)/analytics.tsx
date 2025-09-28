import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Center } from '@/components/ui/center';
import { VStack } from '@/components/ui/vstack';
import useFeedbackHistory from '@/hooks/useFeedbackHistory';
import { GluestackUIProvider } from '@/components/ui/gluestack-ui-provider';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import CenteredCard from '@/components/CenteredCard';
import { calculateDailyFeedbackStats } from '@/utils/AnalyticsUtils';
import { useCallback, useEffect, useState } from 'react';
import { DailyFeedbackStats } from '@/types/feedbackHistoryData';
import { createConfirmationAlert } from '@/utils/ConfirmationAlertUtils';
import AnalyticsChart from '@/components/AnalyticsChart';

export default function AnalyticsScreen() {
  const insets = useSafeAreaInsets();
  const { feedbackData, loading, error, refetch } = useFeedbackHistory();
  const [dailyStats, setDailyStats] = useState<DailyFeedbackStats[]>([]);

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
  now: Date = new Date() // injectable clock for tests
) => {
  const weekdayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  // map JS getDay() (Sun=0..Sat=6) -> Mon-first (Mon=0..Sun=6)
  const toMonFirst = (d: Date) => (d.getDay() + 6) % 7;

  const todayIdx = toMonFirst(now);
  const sums = Array(7).fill(0);
  const counts = Array(7).fill(0);

  for (const s of stats) {
    const idx = toMonFirst(s.date);
    const v = Number(s[dataKey] ?? 0);
    if (!Number.isFinite(v)) continue;
    sums[idx] += v;
    counts[idx] += 1;
  }

  return weekdayLabels.map((label, i) => ({
    label: i === todayIdx ? 'Today' : label,
    value: counts[i] ? sums[i] / counts[i] : 0,
  }));
};

  // Watch for updates to error state from useFeedbackHistory
  useEffect(() => {
    if (!loading && error) {
      errorFetchingDataAlert();
    }
  }, [loading, error]);


  

  return (
    <GluestackUIProvider>
      <SafeAreaView style={{ flex: 1, backgroundColor: 'white' }}>
        {/* Decorative circles */}
        <View style={[styles.circlesContainer, { top: insets.top + 75, left: insets.left }]}>
          <View style={styles.circleOne} />
          <View style={styles.circleTwo} />
        </View>
        {/* Loading, error, and success state */}
        {loading ? (
          <CenteredCard centerStyle="flex-1">
            <Text className="text-center font-heading text-3xl">Fetching your feedback...</Text>
            <ActivityIndicator size={48} color="gray" className="mt-4" testID="loading-indicator" />
          </CenteredCard>
        ) : (
          // Main content
          <ScrollView className="flex-1 bg-white" contentContainerStyle={{ paddingTop: 160, paddingBottom: 100 }}>
            <Center>
              <VStack space="sm" className="items-center">
                <Text className="text-center font-heading text-3xl">Performance</Text>
                <Text className="text-medium text-center font-heading text-gray-900">
                  View your performance over time
                </Text>
              </VStack>
            </Center>
            <AnalyticsChart title={'Average Score vs Day'} data={prepareChartData(dailyStats, 'averageScore')} color={'#512888'}> 
            </AnalyticsChart>
            <AnalyticsChart title={'Average Issues vs Day'} data={prepareChartData(dailyStats, 'averagePotentialIssues')} color={'#F880A1'}>
            </AnalyticsChart>
            <AnalyticsChart title={'Average Errors vs Day'} data={prepareChartData(dailyStats, 'averagePhonemeErrors')} color={'#FFCC01'}>
            </AnalyticsChart>
          </ScrollView>
        )}
      </SafeAreaView>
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
    zIndex: 2,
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
