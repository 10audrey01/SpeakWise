import { useRoute, useNavigation } from '@react-navigation/native';
import { ScrollView, Text, View, StyleSheet, Button } from 'react-native';
import { AnalysisResultData } from '@/types/AnalysisResultData';
import { useLayoutEffect } from 'react';
import { useEffect, useState } from 'react';
import CenteredCard from '@/components/CenteredCard';
import SemiCircleProgressBar from '@/components/SemiCircleProgressBar';
import { HighlightedText } from '@/components/HighlightedText';
import { CustomCard, CustomCardText } from '@/components/CustomCard';
import PhonemeErrorsCard from '@/components/PhonemeErrorsCard';
import { useLocalSearchParams } from 'expo-router';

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
  const feedbackEntry = feedback ? JSON.parse(feedback) : null;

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

  useEffect(() => {
    if (feedbackEntry) {
      setSpeechResult(feedbackEntry.result as AnalysisResultData);

      // set navigation title once
      navigation.setOptions({
        title: `Feedback (${new Date(feedbackEntry.createdAt).toDateString()})`,
      });
    }
  }, []); // run only once on mount

  if (!feedbackEntry) return <Text>No feedback data found.</Text>;

  const [speechResult, setSpeechResult] = useState<AnalysisResultData | null>(null);

  return (
    <ScrollView contentContainerStyle={[styles.content, { backgroundColor: 'white', flexGrow: 1 }]}>
      <View style={{ padding: 16 }}>
        {speechResult && (
          <>
            {speechResult.isCorrect ? (
              // Success (perfect pronunciation)
              <>
                <CenteredCard>
                  <Text className="text-center font-heading text-3xl" testID="analysis-complete">
                    Well Done!
                  </Text>
                  <Text className="text-center font-medium text-lg">You pronounced that perfectly.</Text>

                  <SemiCircleProgressBar score={speechResult.overallScore} size={220} strokeWidth={14} />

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

                  <SemiCircleProgressBar score={speechResult.overallScore} size={200} strokeWidth={14} />

                  <HighlightedText
                    className="text-center font-heading text-3xl"
                    text={speechResult.referenceText}
                    phonemeTranscription={speechResult.phonemeTranscription}
                    errors={speechResult.phonemeErrors}
                    mode="target"
                  />
                </CenteredCard>

                <CenteredCard>
                  <CustomCard title="Potential Issues">
                    {speechResult.potentialIssues.map((issue, index) => (
                      <CustomCardText key={index} text={`\u2022 ${issue}`} />
                    ))}
                  </CustomCard>

                  <PhonemeErrorsCard analysisResultData={speechResult} />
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
