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

  const stateWrapperStyle = {
    flex: 1,
    backgroundColor: 'white',
  };

  const innerCenterStyle = {
    flex: 1,
    justifyContent: 'center' as const,
    alignItems: 'center' as const,
    // Shift upward by half the header height to visually center in full screen (including header area)
    transform: [{ translateY: -headerHeight / 2 }],
  };

  useLayoutEffect(() => {
    navigation.setOptions({
      title: 'Feedback History',
      headerTitleStyle: {
        fontFamily: 'Poppins-Bold', // make sure Poppins is loaded
        fontSize: 20,
      },
    });
  }, [navigation]);

  if (loading) {
    return (
      <View style={stateWrapperStyle}>
        <View style={innerCenterStyle}>
          <ActivityIndicator size="large" />
        </View>
      </View>
    );
  }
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

  // Sort feedbackData by createdAt descending (most recent first)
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
            <BackgroundCircles style={{ top: insets.top + 75, right: insets.right }} />
            <View style={{ height: 64 }} />
          </>
        }
        renderItem={({ item }) => (
          <Pressable
            onPress={() =>
              router.push({
                pathname: '/FeedbackOverview',
                params: { feedback: JSON.stringify(item) },
              })
            }
            style={{
              padding: 28,
              borderBottomWidth: 1,
              borderBottomColor: '#ccc',
              marginBottom: 16, // spacing between buttons
            }}
          >
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <View>
                <Text className="font-medium">Date: {item.createdAt?.toDateString()}</Text>
                <Text className="font-body">{item.referenceText}</Text>
                <Text className="font-body">Score: {item.feedback.overallScore}</Text>
              </View>
              <IconSymbol name="chevron.right" size={24} color="#888" />
            </View>
          </Pressable>
        )}
      />
    </View>
  );
}
