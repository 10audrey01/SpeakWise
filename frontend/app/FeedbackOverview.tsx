/**
 * FeedbackOverview - Pronunciation analysis result viewer
 * 
 * Shows users their pronunciation feedback with either a success celebration
 * or detailed error breakdown with phoneme-level analysis. Feedback data
 * comes through navigation params as a JSON-encoded string.
 */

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
    <ScrollView contentContainerStyle={[styles.content, { backgroundColor: 'white', flexGrow: 1 }]}>
      <View style={{ padding: 16 }}>
        {speechResult && (
          <>
            {speechResult.feedback.isCorrect ? (
              // Perfect pronunciation path - show celebration UI
              <>
                <CenteredCard>
                  <Text className="text-center font-heading text-3xl" testID="analysis-complete">
                    Well Done!
                  </Text>
                  <Text className="text-center font-medium text-lg">You pronounced that perfectly.</Text>

                  {/* Larger progress bar for visual impact on success */}
                  <SemiCircleProgressBar score={speechResult.feedback.overallScore} size={220} strokeWidth={14} />

                  {/* Show what they pronounced correctly in quotes */}
                  <Text className="text-center font-heading text-3xl">{`"${speechResult.referenceText}"`}</Text>
                </CenteredCard>
              </>
            ) : (
              // Error analysis path - show detailed feedback
              <>
                {/* Main feedback summary card */}
                <CenteredCard>
                  <Text className="text-center font-heading text-3xl" testID="analysis-complete">
                    Your feedback:
                  </Text>

                  {/* Smaller progress bar to make room for error details below */}
                  <SemiCircleProgressBar score={speechResult.feedback.overallScore} size={200} strokeWidth={14} />

                  {/* Text with error highlighting based on phoneme analysis */}
                  <HighlightedText
                    className="text-center font-heading text-3xl"
                    text={speechResult.referenceText}
                    errors={speechResult.errors}
                    graphemeAlignment={speechResult.graphemeAlignment}
                    mode="target"
                  />
                </CenteredCard>

                {/* Detailed error breakdown section */}
                <CenteredCard>
                  {/* High-level issues like "unclear consonants" */}
                  <CustomCard title="Potential Issues">
                    {speechResult.feedback.potentialIssues.map((issue, index) => (
                      <CustomCardText key={index} text={`\u2022 ${issue}`} />
                    ))}
                  </CustomCard>

                  {/* Phoneme-by-phoneme error analysis */}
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
