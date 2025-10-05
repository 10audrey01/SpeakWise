import { View, Text, StyleSheet, ActivityIndicator, Pressable, FlatList } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import useFeedbackHistory from '@/hooks/useFeedbackHistory';
import { useRouter } from 'expo-router';
import { useNavigation } from 'expo-router';
import { useLayoutEffect } from 'react';
import { IconSymbol } from '@/components/ui/IconSymbol';
import { useHeaderHeight } from '@react-navigation/elements';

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
  const sortedFeedbackData = [...feedbackData].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

  return (
    <View style={{ flex: 1, backgroundColor: 'white' }}>
      <FlatList
        data={sortedFeedbackData}
        keyExtractor={(item) => item.analysisId}
        contentContainerStyle={{ paddingBottom: 100 }}
        ListHeaderComponent={
          <>
            <View style={[styles.circlesContainer, { top: insets.top + 75, right: insets.right }]}>
              <View style={styles.circleOne} />
              <View style={styles.circleTwo} />
            </View>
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
                <Text className="font-medium">Date: {item.createdAt.toDateString()}</Text>
                <Text className="font-body">{item.result.referenceText}</Text>
                <Text className="font-body">Score: {item.result.overallScore}</Text>
              </View>
              <IconSymbol name="chevron.right" size={24} color="#888" />
            </View>
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#222',
  },
  subtitle: {
    fontSize: 16,
    color: '#555',
    marginBottom: 24,
  },
  card: {
    backgroundColor: '#f9fafb',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 6,
  },
  cardText: {
    fontSize: 16,
    marginBottom: 4,
  },
  safeArea: {
    flex: 1,
    backgroundColor: 'white',
  },
  circlesContainer: {
    position: 'absolute',
    zIndex: -1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  circleOne: {
    width: 204,
    height: 192,
    borderRadius: 100,
    backgroundColor: '#F74C7AB2',
    position: 'absolute',
    top: -220,
    right: -140,
  },
  circleTwo: {
    width: 204,
    height: 192,
    borderRadius: 100,
    backgroundColor: '#F74C7AB2',
    position: 'absolute',
    top: -280,
    right: -45,
  },
  bottomBar: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 12,
    backgroundColor: 'white',
    paddingTop: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 6,
  },
  bottomButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  heading: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#222',
    marginBottom: 24,
  },
});
