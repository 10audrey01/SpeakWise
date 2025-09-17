import React, { useState } from 'react';
import { Modal, View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Asset } from 'expo-asset';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import * as Speech from 'expo-speech';
import { Button, ButtonText } from '@/components/ui/button';
import { AccordionContentText } from './ui/accordion';
import { Alert, AlertIcon } from './ui/alert';
import { CloseCircleIcon } from './ui/icon';
import CenteredCard from './CenteredCard';
import CustomAccordion from './CustomAccordion';
import ExitConfirmationDialog from './ExitConfirmationDialog';
import { HighlightedText } from './HighlightedText';
import PhonemeErrorsAccordion from './PhonemeErrorAccordion';
import useSpeechAnalysis from '@/hooks/useSpeechAnalysis';
import { AnalysisResultData } from '@/types/AnalysisResultData';
import SemiCircleProgressBar from './SemiCircleProgressBar';

// MOCK REFERENCE TEXT AND AUDIO FILE
const REFERENCE_TEXT = 'She sells seashells by the seashore.';
const AUDIO_FILE = {
  uri: Asset.fromModule(require('@/assets/audio/mock-audio.wav')).uri,
  name: 'mock-audio.wav',
  type: 'audio/wav',
};

type AnalysisModalProps = {
  visible: boolean;
  onClose: () => void;

  // Optional overrides – if not provided we use TTS fallback
  onPressCoach?: () => void;
  onPressYou?: () => void;

  // Optional disables (in addition to internal loading state)
  coachDisabled?: boolean;
  youDisabled?: boolean;
};

export default function AnalysisModal({
  visible,
  onClose,
  onPressCoach,
  onPressYou,
  coachDisabled,
  youDisabled,
}: AnalysisModalProps) {
  const insets = useSafeAreaInsets();
  const [showExitDialog, setShowExitDialog] = useState(false);
  const { analyseSpeech, isLoading } = useSpeechAnalysis();
  const [showNext, setShowNext] = useState(false);
  const [speechResult, setSpeechResult] = useState<AnalysisResultData | null>(null);

  const handleAnalyseSpeech = async () => {
    setShowNext(false);
    const result = await analyseSpeech(REFERENCE_TEXT, AUDIO_FILE);
    setSpeechResult(result);
    setShowNext(true);
  };

  const handleClosePress = () => setShowExitDialog(true);
  const handleCancelExit = () => setShowExitDialog(false);
  const handleConfirmExit = () => {
    setShowExitDialog(false);
    setShowNext(false);
    setSpeechResult(null);
    onClose();
  };

  // ---- TTS helpers / fallbacks ----
  const speakText = (text?: string) => {
    const toSpeak = (text ?? '').trim();
    if (!toSpeak) return;
    try {
      Speech.stop();
      Speech.speak(toSpeak, { language: 'en-US', pitch: 1.0, rate: 1.0 });
    } catch {
      // noop
    }
  };

  const defaultCoachPress = () => speakText(speechResult?.referenceText ?? REFERENCE_TEXT);
  // For now we don’t have user-recording playback wired; fallback to reading the sentence as “You”
  const defaultYouPress = () => speakText(speechResult?.referenceText ?? REFERENCE_TEXT);

  const handleCoachPress = onPressCoach ?? defaultCoachPress;
  const handleYouPress = onPressYou ?? defaultYouPress;

  const coachIsDisabled = !!coachDisabled || isLoading;
  const youIsDisabled = !!youDisabled || isLoading;

  return (
    <Modal
      animationType="slide"
      presentationStyle="fullScreen"
      statusBarTranslucent
      visible={visible}
      testID="analysis-modal"
    >
      <SafeAreaView style={{ flex: 1, backgroundColor: 'white' }}>
        {/* Decorative circles */}
        <View style={[styles.circlesContainer, { top: insets.top + 75, right: insets.right }]}>
          <View style={styles.circleOne} />
          <View style={styles.circleTwo} />
        </View>

        {/* Close button */}
        <Button
          onPress={handleClosePress}
          style={{
            position: 'absolute',
            top: insets.top,
            left: insets.left,
            zIndex: 1,
            backgroundColor: 'transparent',
            height: 70,
          }}
          testID="close-modal"
        >
          <ButtonText style={{ fontSize: 70, lineHeight: 70, color: 'black' }}>×</ButtonText>
        </Button>

        {/* Idle state: start analysis */}
        {!isLoading && !showNext && !showExitDialog && (
          <CenteredCard centerStyle="flex-1">
            <Button size="md" variant="solid" action="secondary" onPress={handleAnalyseSpeech}>
              <ButtonText className="text-white">Analyse Speech</ButtonText>
            </Button>
          </CenteredCard>
        )}

        {/* Loading state */}
        {isLoading && !showExitDialog && (
          <CenteredCard centerStyle="flex-1">
            <Text className="text-center font-heading text-3xl">Analysing your speech...</Text>
            <ActivityIndicator size={48} color="gray" className="mt-4" testID="loading-indicator" />
          </CenteredCard>
        )}

        {/* Results */}
        {showNext && !showExitDialog && (
          <>
            {speechResult ? (
              speechResult.isCorrect ? (
                // Success (perfect pronunciation)
                <CenteredCard centerStyle="mt-[200px]">
                  <Text className="text-center font-heading text-3xl" testID="analysis-complete">
                    Well Done!
                  </Text>
                  <Text className="text-center font-medium text-lg">You pronounced that perfectly.</Text>

                  <View style={{ alignItems: 'center', justifyContent: 'center', marginVertical: 24 }}>
                    <SemiCircleProgressBar score={speechResult.overallScore} size={220} strokeWidth={16} />
                  </View>

                  <Text className="text-center font-heading text-3xl">{`"${speechResult.referenceText}"`}</Text>

                  <Button size="md" variant="solid" className="bg-tertiary-500 mt-4" style={{ borderRadius: 10 }}>
                    <ButtonText className="text-black">
                      Next Prompt <Text style={{ fontSize: 17 }}>➔</Text>
                    </ButtonText>
                  </Button>
                </CenteredCard>
              ) : (
                // Feedback with accordions
                <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingTop: 100 }}>
                  <CenteredCard>
                    <Text className="text-center font-heading text-3xl" testID="analysis-complete">
                      Your feedback:
                    </Text>

                    <View style={{ alignItems: 'center', justifyContent: 'center', marginTop: 8, marginBottom: 4 }}>
                      <SemiCircleProgressBar score={speechResult.overallScore} size={200} strokeWidth={14} />
                    </View>

                    <HighlightedText
                      className="text-center font-heading text-3xl"
                      text={speechResult.referenceText}
                      phonemeTranscription={speechResult.phonemeTranscription}
                      errors={speechResult.phonemeErrors}
                      mode="target"
                    />
                  </CenteredCard>

                  <CenteredCard>
                    <CustomAccordion title="Potential Issues" style="mb-3">
                      {speechResult.potentialIssues.map((issue, index) => (
                        <AccordionContentText key={index} className="text-[17px]">
                          {`\u2022 ${issue}`}
                        </AccordionContentText>
                      ))}
                    </CustomAccordion>

                    <PhonemeErrorsAccordion analysisResultData={speechResult} />
                  </CenteredCard>
                </ScrollView>
              )
            ) : (
              // Error case
              <CenteredCard centerStyle="mt-[200px]">
                <Text className="text-center font-heading text-3xl">Your feedback:</Text>
                <Alert action="error" variant="outline" className="mt-[30px] flex-col" testID="analysis-complete">
                  <View className="flex-row pr-4">
                    <View className="h-full">
                      <AlertIcon size="xl" as={CloseCircleIcon} />
                    </View>
                    <View className="items-left ml-3 flex-1 flex-col">
                      <Text className="font-medium text-lg text-[#991b1b]">Unable to analyse audio</Text>
                      <Text className="mt-2 font-body text-lg">
                        Sorry, there was an error analysing your audio. We have no feedback to give you right now.
                      </Text>
                      <Button variant="solid" action="secondary" className="w-90 mt-4" onPress={handleAnalyseSpeech}>
                        <Text className="font-medium text-white">Try again</Text>
                      </Button>
                    </View>
                  </View>
                  <View className="w-full items-center" />
                </Alert>
              </CenteredCard>
            )}
          </>
        )}

        {/* Coach / You bottom bar */}
        {showNext && !showExitDialog && (
          <View
            style={[styles.bottomBar, { paddingBottom: insets.bottom > 0 ? insets.bottom : 12 }]}
            testID="analysis-bottom-bar"
          >
            <View style={styles.bottomButtons}>
              <Button
                action="primary"
                size="lg"
                onPress={handleCoachPress}
                disabled={coachIsDisabled}
                className="flex-1 bg-[#512888]"
                testID="btn-coach"
              >
                <ButtonText size="lg" className="mr-2 text-white">
                  Coach
                </ButtonText>
                <FontAwesome name="volume-up" size={20} color="white" />
              </Button>

              <Button
                action="primary"
                size="lg"
                onPress={handleYouPress}
                disabled={youIsDisabled}
                className="flex-1 bg-[#512888]"
                testID="btn-you"
              >
                <ButtonText size="lg" className="mr-2 text-white">
                  You
                </ButtonText>
                <FontAwesome name="volume-up" size={20} color="white" />
              </Button>
            </View>
          </View>
        )}

        {/* Exit Confirmation Dialog */}
        <ExitConfirmationDialog isOpen={showExitDialog} onClose={handleCancelExit} onConfirm={handleConfirmExit} />
      </SafeAreaView>
    </Modal>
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
    backgroundColor: '#512888B3',
    position: 'absolute',
    top: -115,
    right: -100,
  },
  circleTwo: {
    width: 204,
    height: 192,
    borderRadius: 100,
    backgroundColor: '#512888B3',
    position: 'absolute',
    top: -210,
    right: -35,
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
});
