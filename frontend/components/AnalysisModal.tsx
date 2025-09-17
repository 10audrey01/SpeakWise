import { AccordionContentText } from './ui/accordion';
import { Alert, AlertIcon } from './ui/alert';
import { AnalysisResultData } from '@/types/AnalysisResultData';
import { Asset } from 'expo-asset';
import { Button, ButtonText } from '@/components/ui/button';
import { useState } from 'react';
import { ActivityIndicator, Modal, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import CenteredCard from './CenteredCard';
import CustomAccordion from './CustomAccordion';
import ExitConfirmationDialog from './ExitConfirmationDialog';
import { HighlightedText } from './HighlightedText';
import PhonemeErrorsAccordion from './PhonemeErrorAccordion';
import { CloseCircleIcon } from './ui/icon/index';
import useSpeechAnalysis from '@/hooks/useSpeechAnalysis';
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
};

export default function AnalysisModal({ visible, onClose }: AnalysisModalProps) {
  const insets = useSafeAreaInsets();
  const [showExitDialog, setShowExitDialog] = useState(false);
  const { analyseSpeech, isLoading } = useSpeechAnalysis();
  const [showNext, setShowNext] = useState(false);
  const [speechResult, setSpeechResult] = useState<AnalysisResultData | null>(null);

  const handleAnalyseSpeech = async () => {
    console.log(AUDIO_FILE);
    setShowNext(false);

    const result = await analyseSpeech(REFERENCE_TEXT, AUDIO_FILE);
    console.log(result);
    setSpeechResult(result);
    setShowNext(true);
  };

  const handleClosePress = () => {
    setShowExitDialog(true);
  };

  const handleCancelExit = () => {
    setShowExitDialog(false);
  };

  const handleConfirmExit = () => {
    setShowExitDialog(false);
    setShowNext(false);
    setSpeechResult(null);
    onClose();
  };

  return (
    <Modal
      animationType="slide"
      presentationStyle="fullScreen"
      statusBarTranslucent={true}
      visible={visible}
      testID="analysis-modal"
    >
      <SafeAreaView style={{ flex: 1, backgroundColor: 'white' }}>
        {/* Overlapping purple circles */}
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
        {!isLoading && !showNext && (
          <CenteredCard centerStyle="flex-1">
            <Button size="md" variant="solid" action="secondary" onPress={handleAnalyseSpeech}>
              <ButtonText className="text-white">Analyse Speech</ButtonText>
            </Button>
          </CenteredCard>
        )}
        {/* Modal content */}
        {isLoading && !showExitDialog && (
          <CenteredCard centerStyle="flex-1">
            <Text className="text-center font-heading text-3xl">Analysing your speech...</Text>
            <ActivityIndicator size={48} color="gray" className="mt-4" testID="loading-indicator" />
          </CenteredCard>
        )}
        {showNext && !showExitDialog && (
          <>
            {speechResult ? (
              speechResult.isCorrect ? (
                <>
                  <CenteredCard centerStyle="mt-[200px]">
                    <Text className="text-center font-heading text-3xl" testID="analysis-complete">
                      Well Done!
                    </Text>
                    <Text className="text-center font-medium text-lg">You pronounced that perfectly.</Text>
                    <View style={{ alignItems: 'center', justifyContent: 'center', marginVertical: 24 }}>
                      <SemiCircleProgressBar score={speechResult.overallScore} size={220} strokeWidth={16} />
                    </View>
                    <Text className="text-center font-heading text-3xl">{`"${speechResult.referenceText}"`}</Text>
                    <Button size="md" variant="solid" className="bg-tertiary-500" style={{ borderRadius: 10 }}>
                      <ButtonText className="text-black">
                        Next Prompt <Text style={{ fontSize: 17 }}>➔</Text>
                      </ButtonText>
                    </Button>
                  </CenteredCard>
                </>
              ) : (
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
                      text={speechResult?.referenceText}
                      phonemeTranscription={speechResult?.phonemeTranscription}
                      errors={speechResult?.phonemeErrors}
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
                    <PhonemeErrorsAccordion analysisResultData={speechResult}></PhonemeErrorsAccordion>
                  </CenteredCard>
                </ScrollView>
              )
            ) : (
              <CenteredCard centerStyle="mt-[200px]" >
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
                  <View className="w-full items-center"></View>
                </Alert>
              </CenteredCard>
            )}
          </>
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
});
