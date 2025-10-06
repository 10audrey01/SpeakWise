import CenteredCard from '@/components/CenteredCard';
import { CustomCard, CustomCardText } from '@/components/CustomCard';
import { HighlightedText } from '@/components/HighlightedText';
import PhonemeErrorsCard from '@/components/PhonemeErrorsCard';
import SemiCircleProgressBar from '@/components/SemiCircleProgressBar';
import { FeedbackResultEntry } from '@/types/feedbackHistoryData';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useLayoutEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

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
    <ScrollView contentContainerStyle={[styles.content, { backgroundColor: 'white', flexGrow: 1 }]}>
      <View style={{ padding: 16 }}>
        {speechResult && (
          <>
            {speechResult.feedback.isCorrect ? (
              // Success (perfect pronunciation)
              <>
                <CenteredCard>
                  <Text className="text-center font-heading text-3xl" testID="analysis-complete">
                    Well Done!
                  </Text>
                  <Text className="text-center font-medium text-lg">You pronounced that perfectly.</Text>

                  <SemiCircleProgressBar score={speechResult.feedback.overallScore} size={220} strokeWidth={14} />

                  <Text className="text-center font-heading text-3xl">{`"${speechResult.referenceText}"`}</Text>
                </CenteredCard>
              </>
            ) : (
              // Feedback with accordions
              <>
                <CenteredCard>
                  <Text className="text-center font-heading text-3xl" testID="analysis-complete">
                    Your feedback:
                  </Text>

                  <SemiCircleProgressBar score={speechResult.feedback.overallScore} size={200} strokeWidth={14} />

                  <HighlightedText
                    className="text-center font-heading text-3xl"
                    text={speechResult.referenceText}
                    errors={speechResult.errors}
                    graphemeAlignment={speechResult.graphemeAlignment}
                    mode="target"
                  />
                </CenteredCard>

                <CenteredCard>
                  <CustomCard title="Potential Issues">
                    {speechResult.feedback.potentialIssues.map((issue, index) => (
                      <CustomCardText key={index} text={`\u2022 ${issue}`} />
                    ))}
                  </CustomCard>

                  <PhonemeErrorsCard analysis={{ ...speechResult, result: speechResult.feedback }} />
                </CenteredCard>
              </>
            )}
          </>
        )}
      </View>
    </ScrollView>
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
});
