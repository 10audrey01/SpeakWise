import AnalysisResultView from '@/components/AnalysisResultView';
import CenteredCard from '@/components/CenteredCard';
import { FeedbackResultEntry } from '@/types/feedbackHistoryData';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useLayoutEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';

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

  const { feedback } = useLocalSearchParams<{ feedback: string }>();
  const feedbackEntry: FeedbackResultEntry = feedback ? JSON.parse(feedback) : null;

  // Dynamically update the title based on the date
  useLayoutEffect(() => {
    navigation.setOptions({
      title: `Feedback (${date})`,
      headerTitleStyle: {
        fontFamily: 'Poppins-Bold', // make sure Poppins is loaded
        fontSize: 20,
      },
    });
  }, [navigation, date]);

  const [speechResult, setSpeechResult] = useState<FeedbackResultEntry | null>(null);

  useEffect(() => {
    if (feedbackEntry) {
      setSpeechResult(feedbackEntry as FeedbackResultEntry);

      // set navigation title once
      navigation.setOptions({
        title: `Feedback (${new Date(feedbackEntry.createdAt ? feedbackEntry.createdAt : '').toDateString()})`,
      });
    }
  }, []); // run only once on mount

  if (!feedbackEntry) return <Text>No feedback data found.</Text>;

  return (
    <ScrollView contentContainerStyle={{ padding: 20, backgroundColor: 'white', flexGrow: 1 }}>
      <View style={{ padding: 16 }}>
        {speechResult && (
          // Success (perfect pronunciation)
          <>
            <CenteredCard>
              <AnalysisResultView speechResult={{ ...speechResult, result: speechResult.feedback }} />
            </CenteredCard>
          </>
        )}
      </View>
    </ScrollView>
  );
}
