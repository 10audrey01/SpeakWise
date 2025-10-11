/**
 * FeedbackOverview - Pronunciation analysis result viewer
 *
 * Shows users their pronunciation feedback with either a success celebration
 * or detailed error breakdown with phoneme-level analysis. Feedback data
 * comes through navigation params as a JSON-encoded string.
 */

import AnalysisResultView from '@/components/AnalysisResultView';
import CenteredCard from '@/components/CenteredCard';
import CustomButton from '@/components/CustomButton';
import { GluestackUIProvider } from '@/components/ui/gluestack-ui-provider/index';
import { FeedbackResultEntry } from '@/types/feedbackHistoryData';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useLayoutEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';

/**
 * Expected route parameters structure
 * Date comes from the history list, other fields for future expansion
 */
type OverviewRouteParams = {
  date: string;
  score: string;
  notes: string;
  visible: boolean;
};

export default function OverviewScreen() {
  const route = useRoute();
  const navigation = useNavigation();
  const { date } = route.params as OverviewRouteParams;

  // Extract the JSON-encoded feedback from URL search params
  const { feedback } = useLocalSearchParams<{ feedback: string }>();
  const feedbackEntry: FeedbackResultEntry = feedback ? JSON.parse(feedback) : null;

  // Set header title immediately using the passed date
  useLayoutEffect(() => {
    navigation.setOptions({
      title: `Feedback (${date})`,
      headerTitleStyle: {
        fontFamily: 'Poppins-Bold',
        fontSize: 20,
      },
    });
  }, [navigation, date]);

  // Local state to hold parsed feedback data
  const [speechResult, setSpeechResult] = useState<FeedbackResultEntry | null>(null);

  // Once feedback loads, update local state and refine the header title
  useEffect(() => {
    if (feedbackEntry) {
      setSpeechResult(feedbackEntry as FeedbackResultEntry);

      navigation.setOptions({
        title: `Feedback (${new Date(feedbackEntry.createdAt ? feedbackEntry.createdAt : '').toDateString()})`,
      });
    }
  }, []);

  // Safety check - shouldn't happen but prevents crashes
  if (!feedbackEntry) return <Text>No feedback data found.</Text>;

  return (
    <GluestackUIProvider>
      <ScrollView contentContainerStyle={{ padding: 20, backgroundColor: 'white', flexGrow: 1 }}>
        {speechResult && (
          // Success (perfect pronunciation)
          <CenteredCard>
            <AnalysisResultView speechResult={{ ...speechResult, result: speechResult.feedback }} />
          </CenteredCard>
        )}
      </ScrollView>
    </GluestackUIProvider>
  );
}
