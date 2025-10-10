/**
 * FeedbackHistoryScreen - List view of user's pronunciation history
 *
 * Displays all past pronunciation attempts in chronological order (newest first).
 * Shows loading, error, and empty states appropriately. Tapping an item navigates
 * to the detailed feedback view with the full analysis.
 */

import BackgroundCircles from '@/components/BackgroundCircles';
import { IconSymbol } from '@/components/ui/IconSymbol';
import useFeedbackHistory from '@/hooks/useFeedbackHistory';
import { useHeaderHeight } from '@react-navigation/elements';
import { useNavigation, useRouter } from 'expo-router';
import { useLayoutEffect } from 'react';
import { ActivityIndicator, FlatList, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function FeedbackHistoryScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const navigation = useNavigation();
  const { feedbackData, loading, error } = useFeedbackHistory();
  const headerHeight = useHeaderHeight();

  // Shared styles for centered states (loading, error, empty)
  const stateWrapperStyle = {
    flex: 1,
    backgroundColor: 'white',
  };

  // Center content accounting for header space
  const innerCenterStyle = {
    flex: 1,
    justifyContent: 'center' as const,
    alignItems: 'center' as const,
    // Shift upward by half the header height to visually center in full screen (including header area)
    transform: [{ translateY: -headerHeight / 2 }],
  };

  // Configure navigation header with custom font
  useLayoutEffect(() => {
    navigation.setOptions({
      title: 'Feedback History',
      headerTitleStyle: {
        fontFamily: 'Poppins-Bold',
        fontSize: 20,
      },
    });
  }, [navigation]);

  // Loading state - show spinner while fetching data
  if (loading) {
    return (
      <View style={stateWrapperStyle}>
        <View style={innerCenterStyle}>
          <ActivityIndicator size="large" />
        </View>
      </View>
    );
  }

  // Error state - network issues or server problems
  if (error) {
    return (
      <View style={stateWrapperStyle}>
        <View style={innerCenterStyle}>
          <Text className="font-bold" style={{ fontSize: 20 }}>
            {error}
          </Text>
        </View>
      </View>
    );
  }

  // Empty state - first-time user or no history yet
  if (!feedbackData?.length) {
    return (
      <View style={stateWrapperStyle}>
        <View style={innerCenterStyle}>
          <Text className="font-bold" style={{ fontSize: 20 }}>
            No feedback history found.
          </Text>
        </View>
      </View>
    );
  }

  // Sort by newest first - users want to see recent attempts at the top
  const sortedFeedbackData = [...feedbackData].sort(
    (a, b) => (b.createdAt?.getTime?.() ?? 0) - (a.createdAt?.getTime?.() ?? 0),
  );

  return (
    <View style={{ flex: 1, backgroundColor: 'white' }}>
      <FlatList
        data={sortedFeedbackData}
        keyExtractor={(item) => item.analysisId}
        contentContainerStyle={{ paddingBottom: 100 }}
        ListHeaderComponent={
          <>
            {/* Decorative background circles for visual appeal */}
            <BackgroundCircles style={{ top: insets.top + 75, right: insets.right }} />
            <View style={{ height: 64 }} />
          </>
        }
        renderItem={({ item }) => (
          <Pressable
            onPress={() =>
              // Navigate to detail view with full feedback data
              router.push({
                pathname: '/FeedbackOverview',
                params: { feedback: JSON.stringify(item) },
              })
            }
            style={{
              padding: 28,
              borderBottomWidth: 1,
              borderBottomColor: '#ccc',
              marginBottom: 16,
            }}
          >
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              {/* Left side - feedback summary info */}
              <View>
                <Text className="font-medium">Date: {item.createdAt?.toDateString()}</Text>
                <Text className="font-body">{item.referenceText}</Text>
                <Text className="font-body">Score: {item.feedback.overallScore}</Text>
              </View>
              {/* Right side - visual indicator this is tappable */}
              <IconSymbol name="chevron.right" size={24} color="#888" />
            </View>
          </Pressable>
        )}
      />
    </View>
  );
}
