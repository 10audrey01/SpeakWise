import { Modal, View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, ButtonIcon, ButtonText } from '@/components/ui/button';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ActivityIndicator } from 'react-native';
import { useState } from 'react';
import { AccordionContentText } from './ui/accordion';
import CenteredCard from './CenteredCard';
import PhonemeErrorsAccordion from './PhonemeErrorAccordion';
import { AnalysisResultData } from '@/types/AnalysisResultData';
import CustomAccordion from './CustomAccordion';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import * as Speech from 'expo-speech';

type AnalysisModalProps = {
  visible: boolean;
  loading: boolean;
  showNext: boolean;
  onClose: () => void;

  onPressCoach?: () => void;
  onPressYou?: () => void;
  coachDisabled?: boolean;
  youDisabled?: boolean;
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

export default function AnalysisModal({ visible, loading, showNext, onClose, onPressCoach, onPressYou, coachDisabled, youDisabled }: AnalysisModalProps) {
  const insets = useSafeAreaInsets();
  const [analysisResultData, setAnalysisResultData] = useState<AnalysisResultData | null>(mockAnalysisResult);

  const speakText = (text: string) => {
    if (!text) return;
    try {
      Speech.stop();
      Speech.speak(text, {
        language: 'en-US',
        pitch: 1.0,
        rate: 1.0,
      });
    } catch (e) {}
  };

  const handleCoachPress = onPressCoach ?? (() => speakText(analysisResultData?.referenceText ?? ''));
  const handleYouPress   = onPressYou   ?? (() => speakText(analysisResultData?.referenceText ?? ''));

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
            {analysisResultData && (
              <>
                {/* Heading and overall score */}
                <CenteredCard centerStyle="mt-[200px]">
                  <Text className="text-center font-heading text-3xl" testID="analysis-complete">
                    Your feedback:
                  </Text>
                  <Text className="text-center font-heading text-3xl">{analysisResultData?.referenceText}</Text>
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
                    <PhonemeErrorsAccordion analysisResultData={analysisResultData}></PhonemeErrorsAccordion>
                  </CenteredCard>
                </ScrollView>
              </>
            )}
          </>
        )}
        {/* Coach and You Buttons and Bar */}
        {showNext && (
          <View
            style={[
              styles.bottomBar,
              { paddingBottom: insets.bottom > 0 ? insets.bottom : 12 },
            ]}
            testID="analysis-bottom-bar"
          >
            <View style={styles.bottomButtons}>
            <Button
              action="primary"
              size="lg"
              onPress={handleCoachPress}
              disabled={!!coachDisabled || !!loading}
              className="flex-1 bg-[#512888]"
              testID="btn-coach"
            >
              <ButtonText size="lg" className="mr-2 text-white">Coach</ButtonText>
              <FontAwesome name="volume-up" size={20} color="white" />
            </Button>

            <Button
              action="primary"
              size="lg"
              onPress={handleYouPress}
              disabled={!!youDisabled || !!loading}
              className="flex-1 bg-[#512888]"
              testID="btn-you"
            >
              <ButtonText size="lg" className="mr-2 text-white">You</ButtonText>
              <FontAwesome name="volume-up" size={20} color="white" />
            </Button>
            </View>
          </View>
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
