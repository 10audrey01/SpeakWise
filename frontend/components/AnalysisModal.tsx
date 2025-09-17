import { AccordionContentText } from '@/components/ui/accordion';
import { Alert, AlertIcon } from '@/components/ui/alert';
import { AnalysisResultData } from '@/types/AnalysisResultData';
import { Audio } from 'expo-av';
import { useAudioRecorder, useAudioRecorderState, AudioModule, setAudioModeAsync, RecordingPresets } from 'expo-audio';
import { Button, ButtonText } from '@/components/ui/button';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Modal, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import CenteredCard from '@/components/CenteredCard';
import CustomAccordion from '@/components/CustomAccordion';
import ExitConfirmationDialog from '@/components/ExitConfirmationDialog';
import { HighlightedText } from '@/components/HighlightedText';
import PhonemeErrorsAccordion from '@/components//PhonemeErrorAccordion';
import { CloseCircleIcon } from '@/components/ui/icon/index';
import useSpeechAnalysis from '@/hooks/useSpeechAnalysis';
import SemiCircleProgressBar from './SemiCircleProgressBar';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import FontAwesome5 from '@expo/vector-icons/FontAwesome5';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';

// MOCK REFERENCE TEXT
const REFERENCE_TEXT = 'She sells seashells by the seashore.';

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

  // expo-audio hooks
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const recorderState = useAudioRecorderState(recorder);

  const [recordingUri, setRecordingUri] = useState<string | null>(null);
  const [soundObj, setSoundObj] = useState<any>(null);

  // Separate state to track if recording has been completed to display appropriate UI
  const [recordingCompleted, setRecordingCompleted] = useState(false);

  useEffect(() => {
    if (visible) {
      // Reset session state whenever modal opens
      setShowNext(false);
      setSpeechResult(null);
      setRecordingUri(null);
      setRecordingCompleted(false);
    }
  }, [visible]);

  // Setup audio
  const setupAudio = async () => {
    const { granted } = await AudioModule.requestRecordingPermissionsAsync();
    if (!granted) {
      return false;
    }
    await setAudioModeAsync({
      allowsRecording: true,
      playsInSilentMode: true,
    });
    return true;
  };

  // Start recording
  const handleRecord = async () => {
    await stopPlayback();
    const ok = await setupAudio();
    if (!ok) {
      console.log('Permission to access microphone denied');
      return;
    }
    await recorder.prepareToRecordAsync();
    recorder.record();
    setRecordingCompleted(false);
  };

  // Stop recording
  const handleStopRecording = async () => {
    try {
      setRecordingUri(recorder.uri);
      recorder.stop();

      setRecordingCompleted(true);
    } catch (err) {
      console.log('Failed to stop recording', err);
    }
  };

  const handlePlay = async () => {
    if (recordingUri) {
      if (soundObj) {
        await soundObj.unloadAsync();
        setSoundObj(null);
      }
      const { sound } = await Audio.Sound.createAsync({ uri: recordingUri });
      setSoundObj(sound);
      await sound.playAsync();
    } else {
      console.log('No recording available to play');
    }
  };

  // Utility to stop playback if user does other actions
  const stopPlayback = async () => {
    if (soundObj) {
      await soundObj.stopAsync();
      await soundObj.unloadAsync();
      setSoundObj(null);
    }
  };

  // Analyse speech using recorded audio if available
  const handleAnalyseSpeech = async () => {
    await stopPlayback();
    if (!recorder.uri) {
      setSpeechResult(null); // return error state
      return;
    }
    console.log(recorder);
    setShowNext(false);
    if (!visible) return;

    const audioFile = { uri: recorder.uri, name: 'user-recording.wav', type: 'audio/wav' };
    const result = await analyseSpeech(REFERENCE_TEXT, audioFile);
    if (!visible) return; // abort if modal closed during analysis

    console.log(result);
    setSpeechResult(result);
    setShowNext(true);
  };

  const handleClosePress = async () => {
    await stopPlayback();
    setShowExitDialog(true);
  };

  const handleCancelExit = () => {
    setShowExitDialog(false);
  };

  const handleConfirmExit = () => {
    setShowExitDialog(false);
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
            <View className="mt-4 flex w-[90%] self-center">
              <Text className="mb-2 text-center font-body text-sm">
                {recorderState.isRecording ? (
                  'Listening...'
                ) : recordingCompleted ? (
                  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                    <MaterialIcons name="check-circle" size={24} color="#F880A1" className="p-1" />
                    <Text className="font-body text-sm">Listening Completed</Text>
                  </View>
                ) : (
                  ''
                )}
              </Text>
              <View className="w-full flex-row justify-center gap-6 self-center">
                <Button
                  size="md"
                  variant="solid"
                  className="flex-1 bg-tertiary-500"
                  style={{ borderRadius: 10 }}
                  onPress={recorderState.isRecording ? handleStopRecording : handleRecord}
                >
                  <ButtonText className="mr-1 font-medium text-black">
                    {recorderState.isRecording ? 'Stop' : recordingUri ? 'Re-record' : 'Record'}
                  </ButtonText>
                  <FontAwesome name={recorderState.isRecording ? 'stop' : 'microphone'} size={20} color="black" />
                </Button>
                <Button
                  size="md"
                  variant="solid"
                  className="flex-1 bg-tertiary-500"
                  style={{ borderRadius: 10 }}
                  onPress={handlePlay}
                  disabled={!recordingUri}
                >
                  <ButtonText className="mr-1 font-medium text-black">Play</ButtonText>
                  <FontAwesome name="play" size={20} color="black" />
                </Button>
              </View>
              <Button
                size="md"
                variant="solid"
                className="mt-8 w-full self-center bg-tertiary-500"
                style={{ borderRadius: 10 }}
                onPress={handleAnalyseSpeech}
                disabled={!recordingCompleted}
              >
                <ButtonText className="mr-2 font-medium text-black">Confirm & get feedback</ButtonText>
                <FontAwesome5 name="check-double" size={20} color="black" />
              </Button>
            </View>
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
              <CenteredCard centerStyle="mt-[200px]">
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
