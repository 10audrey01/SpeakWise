import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Center } from '@/components/ui/center';
import { VStack } from '@/components/ui/vstack';
import useFeedbackHistory from '@/hooks/useFeedbackHistory';
import { GluestackUIProvider } from '@/components/ui/gluestack-ui-provider';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

export default function TabTwoScreen() {
  const insets = useSafeAreaInsets();
  const { feedbackData, loading, error, refetch } = useFeedbackHistory();

  // TODO: Implement graphs using feedbackData (currently a list of types FeedbackResultEntry)
  console.log('Feedback Data:', feedbackData);

  return (
    <GluestackUIProvider>
      <SafeAreaView style={{ flex: 1, backgroundColor: 'white' }}>
        {/* Decorative circles */}
        <View style={[styles.circlesContainer, { top: insets.top + 75, left: insets.left }]}>
          <View style={styles.circleOne} />
          <View style={styles.circleTwo} />
        </View>
        {/* Main content */}
        <ScrollView className="flex-1 bg-white" contentContainerStyle={{ paddingTop: 160, paddingBottom: 100 }}>
          <Center>
            <VStack space="sm" className="items-center">
              <Text className="text-center font-heading text-3xl">Performance</Text>
              <Text className="text-medium text-center font-heading text-gray-900">
                View your performance over time
              </Text>
            </VStack>
          </Center>
        </ScrollView>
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
