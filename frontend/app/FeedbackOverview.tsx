import CenteredCard from '@/components/CenteredCard';
import { CustomCard, CustomCardText } from '@/components/CustomCard';
import { HighlightedText } from '@/components/HighlightedText';
import PhonemeErrorsCard from '@/components/PhonemeErrorsCard';
import SemiCircleProgressBar from '@/components/SemiCircleProgressBar';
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
