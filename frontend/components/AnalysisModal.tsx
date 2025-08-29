import { Modal, View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, ButtonText } from '@/components/ui/button';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ActivityIndicator } from 'react-native';
import { useState } from 'react';
import { AccordionContentText } from './ui/accordion';
import CenteredCard from './CenteredCard';
import PhonemeErrorsAccordion from './PhonemeErrorAccordion';
import { AnalysisResultData } from '@/types/AnalysisResultData';
import CustomAccordion from './CustomAccordion';

type AnalysisModalProps = {
  visible: boolean;
  loading: boolean;
  showNext: boolean;
  onClose: () => void;
};

// TO BE DELETED ONCE API RESULTS ARE RETURNED
const mockAnalysisResult: AnalysisResultData = {
  referenceText: 'She sells seashells by the seashore.',
  overallScore: 85,
  potentialIssues: ['Imprecise consonants', 'Slow rate'],
  phonemeErrors: [
    { intended: 'sh', given: 's', position: 4 },
    { intended: 'sh', given: 's', position: 10 },
  ],
};

const mockAnalysisNoError: AnalysisResultData = {
  referenceText: 'She sells seashells by the seashore.',
  overallScore: 100,
  potentialIssues: [],
  phonemeErrors: [],
};

export default function AnalysisModal({ visible, loading, showNext, onClose }: AnalysisModalProps) {
  const insets = useSafeAreaInsets();
  const [analysisResultData, setAnalysisResultData] = useState<AnalysisResultData | null>(mockAnalysisNoError);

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
          onPress={onClose}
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
            {analysisResultData && analysisResultData.overallScore === 100 ? (
              <>
                <CenteredCard centerStyle="mt-[200px]">
                  <Text className="text-center font-heading text-3xl" testID="analysis-complete">
                    Well Done!
                  </Text>
                  <Text className="text-center font-medium text-lg">You pronounced that perfectly.</Text>
                  <Text className="text-center font-heading text-3xl">{`"${analysisResultData.referenceText}"`}</Text>
                  <Button size="md" variant="solid" className="bg-tertiary-500" style={{ borderRadius: 10 }}>
                    <ButtonText className="text-black">
                      Next Prompt <Text style={{ fontSize: 17 }}>➔</Text>
                    </ButtonText>
                  </Button>
                </CenteredCard>
              </>
            ) : (
              analysisResultData && (
                <>
                  {/* Heading and overall score */}
                  <CenteredCard centerStyle="mt-[200px]">
                    <Text className="text-center font-heading text-3xl" testID="analysis-complete">
                      Your feedback:
                    </Text>
                    <Text className="text-center font-heading text-3xl">{`"${analysisResultData.referenceText}"`}</Text>
                  </CenteredCard>
                  {/* Potential issues and phoneme error accordions */}
                  <ScrollView className="grow-0">
                    <CenteredCard>
                      <CustomAccordion title="Potential Issues" style="mb-3">
                        {analysisResultData.potentialIssues.map((issue, index) => (
                          <AccordionContentText key={index} className="text-[17px]">
                            {`\u2022 ${issue}`}
                          </AccordionContentText>
                        ))}
                      </CustomAccordion>
                      <PhonemeErrorsAccordion analysisResultData={analysisResultData} />
                    </CenteredCard>
                  </ScrollView>
                </>
              )
            )}
          </>
        )}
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
