import { Modal, View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, ButtonText } from '@/components/ui/button';
import { useRef, useState } from 'react';
import { AccordionContentText } from './ui/accordion';
import CenteredCard from './CenteredCard';
import PhonemeErrorsAccordion from './PhonemeErrorAccordion';
import { AnalysisResultData } from '@/types/AnalysisResultData';
import CustomAccordion from './CustomAccordion';
import ExitConfirmationDialog from './ExitConfirmationDialog';
import { Alert, AlertIcon } from './ui/alert';
import { CloseCircleIcon } from './ui/icon/index';
import useSpeechAnalysis from '@/hooks/useSpeechAnalysis';
import { Asset } from 'expo-asset';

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
  const remainingTimeRef = useRef<number>(10000);
  const startTimeRef = useRef<number>(0);
  const [speechResult, setSpeechResult] = useState<AnalysisResultData | null>(null);

  const handleAnalyseSpeech = async () => {
    console.log(AUDIO_FILE);
    setShowNext(false);
    remainingTimeRef.current = 10000;
    startTimeRef.current = Date.now();

    const result = await analyseSpeech(REFERENCE_TEXT, AUDIO_FILE);
    if (result) {
      console.log(result);
      setSpeechResult(result);
    }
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
    remainingTimeRef.current = 10000;
    startTimeRef.current = 0;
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
        {isLoading && (
          <CenteredCard centerStyle="flex-1">
            <Text className="text-center font-heading text-3xl">Analysing your speech...</Text>
            <ActivityIndicator size={48} color="gray" className="mt-4" testID="loading-indicator" />
          </CenteredCard>
        )}
        {showNext && (
          <>
            {speechResult ? (
              // If pronunciation is correct, display success message
              speechResult.isCorrect ? (
                <CenteredCard centerStyle="mt-[200px]">
                  <Text className="text-center font-heading text-3xl" testID="analysis-complete">
                    Well Done!
                  </Text>
                  <Text className="text-center font-medium text-lg">You pronounced that perfectly.</Text>
                  <Text className="text-center font-heading text-3xl">{`"${speechResult.referenceText}"`}</Text>
                  <Button size="md" variant="solid" className="bg-tertiary-500" style={{ borderRadius: 10 }}>
                    <ButtonText className="text-black">
                      Next Prompt <Text style={{ fontSize: 17 }}>➔</Text>
                    </ButtonText>
                  </Button>
                </CenteredCard>
              ) : (
                // If pronunciation is incorrect, display feedback via accordions
                <>
                  <CenteredCard centerStyle="mt-[200px]">
                    <Text className="text-center font-heading text-3xl" testID="analysis-complete">
                      Your feedback:
                    </Text>
                    <Text className="text-center font-heading text-3xl">{speechResult.referenceText}</Text>
                  </CenteredCard>
                  <ScrollView className="grow-0">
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
                </>
              )
            ) : (
              // Handle error case
              <CenteredCard centerStyle="mt-[200px]">
                <Text className="text-center font-heading text-3xl" testID="analysis-complete">
                  Your feedback:
                </Text>
                <Alert action="error" variant="outline" className="mt-[30px] flex-col">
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
