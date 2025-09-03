import { Button, ButtonText } from '@/components/ui/button';
import { AnalysisResultData } from '@/types/AnalysisResultData';
import { useState } from 'react';
import { ActivityIndicator, Modal, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import CenteredCard from './CenteredCard';
import CustomAccordion from './CustomAccordion';
import ExitConfirmationDialog from './ExitConfirmationDialog';
import { HighlightedText } from './HighlightedText';
import PhonemeErrorsAccordion from './PhonemeErrorAccordion';
import { AccordionContentText } from './ui/accordion';

type AnalysisModalProps = {
  visible: boolean;
  loading: boolean;
  showNext: boolean;
  speechResult: AnalysisResultData | null;
  onClose: () => void;
  onSessionPause: () => void;
  onSessionResume: () => void;
};

export default function AnalysisModal({
  visible,
  loading,
  showNext,
  speechResult,
  onClose,
  onSessionPause,
  onSessionResume,
}: AnalysisModalProps) {
  const insets = useSafeAreaInsets();
  const [showExitDialog, setShowExitDialog] = useState(false);

  const handleClosePress = () => {
    setShowExitDialog(true);
    onSessionPause(); // Pause the session when exit dialog opens
  };

  const handleCancelExit = () => {
    setShowExitDialog(false);
    onSessionResume(); // Resume the session when user cancels exit
  };

  const handleConfirmExit = () => {
    setShowExitDialog(false);
    onClose(); // This will also clear the timer in the parent component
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
        {/* Modal content */}
        {loading && (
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
                    <HighlightedText
                      className="text-center font-heading text-3xl"
                      text={speechResult?.referenceText}
                      phonemeTranscription={speechResult?.phonemeTranscription}
                      errors={speechResult?.phonemeErrors}
                      mode="target"
                    />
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
              // TODO: Handle error case
              console.log('No speech result available.')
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
