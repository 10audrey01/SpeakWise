import PhonemeErrorsAccordion from '@/components//PhonemeErrorAccordion';
import CenteredCard from '@/components/CenteredCard';
import CustomAccordion from '@/components/CustomAccordion';
import ExitConfirmationDialog from '@/components/ExitConfirmationDialog';
import { HighlightedText } from '@/components/HighlightedText';
import { AccordionContentText } from '@/components/ui/accordion';
import { Alert, AlertIcon } from '@/components/ui/alert';
import { Button, ButtonText } from '@/components/ui/button';
import { CloseCircleIcon } from '@/components/ui/icon/index';
import useSpeechAnalysis from '@/hooks/useSpeechAnalysis';
import { AnalysisResultData } from '@/types/AnalysisResultData';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import FontAwesome5 from '@expo/vector-icons/FontAwesome5';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { AudioModule, RecordingPresets, setAudioModeAsync, useAudioRecorder, useAudioRecorderState } from 'expo-audio';
import { Audio } from 'expo-av';
import * as Speech from 'expo-speech';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert as AlertRN, Modal, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import ChatBubble from './ChatBubble';
import SemiCircleProgressBar from './SemiCircleProgressBar';

// MOCK REFERENCE TEXT
const REFERENCE_TEXT = 'She sells seashells by the seashore.';

type AnalysisModalProps = {
  visible: boolean;
  onClose: () => void;
  prompts: string[];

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
  prompts,
  onPressCoach,
  onPressYou,
  coachDisabled,
  youDisabled,
}: AnalysisModalProps) {
  const insets = useSafeAreaInsets();
  const [showExitDialog, setShowExitDialog] = useState<boolean>(false);
  const { analyseSpeech, isLoading } = useSpeechAnalysis();
  const [showNext, setShowNext] = useState<boolean>(false);
  const [speechResult, setSpeechResult] = useState<AnalysisResultData | null>(null);
  const [promptCounter, setPromptCounter] = useState<number>(0);
  const [currentPrompt, setCurrentPrompt] = useState<string>('');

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

      // Reset to first prompt when newly opened
      setPromptCounter(0);
    }
  }, [visible]);

  // Update currentPrompt when promptCounter or prompts change
  useEffect(() => {
    if (prompts[promptCounter]) {
      setCurrentPrompt(prompts[promptCounter]);
    } else {
      setCurrentPrompt('');
    }
  }, [promptCounter, prompts]);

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
    try {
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
    } catch (error) {
      console.error(error);
      AlertRN.alert('Error', 'There was an error analysing your speech. Please try again.');
    }

    console.log(recorder);
    setShowNext(false);
    if (!visible) return;

    const audioFile = { uri: recorder.uri, name: 'user-recording.wav', type: 'audio/wav' };
    const result = await analyseSpeech(currentPrompt, audioFile);
    if (!visible) return; // abort if modal closed during analysis

    console.log(result);
    setSpeechResult(result);
    setShowNext(true);
  };

  const handleClosePress = async () => {
    await stopPlayback();
    if (recorderState.isRecording) {
      recorder.stop();
    }
    setShowExitDialog(true);
  };

  const handleCancelExit = () => {
    setShowExitDialog(false);
  };

  const handleConfirmExit = () => {
    setShowExitDialog(false);
    setPromptCounter(0);
    onClose();
  };

  const isLastPrompt = promptCounter >= (prompts.length ? prompts.length - 1 : 0); // ADDED
  const nextCtaLabel = isLastPrompt ? 'Finish Practising' : 'Next Prompt'; // ADDED

  const handleNextOrFinish = async () => {
    await stopPlayback();
    if (recorderState.isRecording) {
      recorder.stop();
    }

    if (isLastPrompt) {
      // End session
      setShowNext(false);
      setSpeechResult(null);
      setRecordingUri(null);
      setRecordingCompleted(false);
      setPromptCounter(0);
      onClose();
      return;
    }

    // Move to next prompt smoothly (no modal flicker)
    setShowNext(false);
    setSpeechResult(null);
    setRecordingUri(null);
    setRecordingCompleted(false);
    setPromptCounter((c) => Math.min(c + 1, prompts.length - 1));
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

  const defaultCoachPress = () => speakText(speechResult?.referenceText ?? '');

  const defaultYouPress = () => {
    if (recordingUri) {
      handlePlay();
    } else {
      console.log('No recording available');
    }
  };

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
          <ScrollView className="flex-1" contentContainerStyle={{ paddingTop: 180, paddingBottom: 120, flexGrow: 1 }}>
            <View className="h-full w-full flex-1 justify-between">
              {/* Instruction */}
              <CenteredCard>
                <ChatBubble bubbleColour="#FFCC0166" style={{ width: '100%' }}>
                  <Text className="text-center font-medium text-[22px]">Record yourself saying:</Text>
                </ChatBubble>
              </CenteredCard>
              {/* Prompt */}
              <CenteredCard>
                <Text className="text-center font-heading text-3xl">{`"${currentPrompt}"`}</Text>
              </CenteredCard>
              {/* Buttons */}
              <CenteredCard>
                <View className="mt-4 flex w-[100%] self-center">
                  {recorderState.isRecording ? (
                    <Text className="mb-2 text-center font-body text-sm">Listening...</Text>
                  ) : recordingCompleted ? (
                    <View className="mb-2 flex-row items-center justify-center">
                      <MaterialIcons name="check-circle" size={24} color="#F880A1" style={{ marginRight: 4 }} />
                      <Text className="font-body text-sm">Listening Completed</Text>
                    </View>
                  ) : (
                    <Text className="mb-2 text-center font-body text-sm"></Text>
                  )}
                  <View className="w-full flex-row justify-center gap-6 self-center">
                    <Button
                      size="md"
                      variant="solid"
                      className="flex-1 bg-tertiary-500"
                      style={{ borderRadius: 10 }}
                      onPress={recorderState.isRecording ? handleStopRecording : handleRecord}
                      testID="record-button"
                    >
                      <ButtonText className="mr-1 font-medium text-black">
                        {recorderState.isRecording ? 'Stop' : recordingUri ? 'Re-record' : 'Record'}
                      </ButtonText>
                      <FontAwesome name={recorderState.isRecording ? 'stop' : 'microphone'} size={20} color="black" />
                    </Button>
                    <Button
                      size="md"
                      variant="solid"
                      className={'flex-1 bg-tertiary-500' + (recordingUri && recordingCompleted ? '' : ' opacity-50')}
                      style={{ borderRadius: 10 }}
                      onPress={handlePlay}
                      disabled={!(recordingUri && recordingCompleted)}
                    >
                      <ButtonText className="mr-1 font-medium text-black">Play</ButtonText>
                      <FontAwesome name="play" size={20} color="black" />
                    </Button>
                  </View>
                  <Button
                    size="md"
                    variant="solid"
                    className={
                      'mt-8 w-full self-center bg-tertiary-500' +
                      (recordingUri && recordingCompleted ? '' : ' opacity-50')
                    }
                    style={{ borderRadius: 10 }}
                    onPress={handleAnalyseSpeech}
                    disabled={!(recordingUri && recordingCompleted)}
                  >
                    <ButtonText className="mr-2 font-medium text-black">Confirm & get feedback</ButtonText>
                    <FontAwesome5 name="check-double" size={20} color="black" />
                  </Button>
                </View>
              </CenteredCard>
            </View>
          </ScrollView>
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
                <CenteredCard centerStyle="mt-[150px]">
                  <Text className="text-center font-heading text-3xl" testID="analysis-complete">
                    Well Done!
                  </Text>
                  <Text className="text-center font-medium text-lg">You pronounced that perfectly.</Text>

                  <SemiCircleProgressBar score={speechResult.overallScore} size={220} strokeWidth={14} />

                  <Text className="text-center font-heading text-3xl">{`"${speechResult.referenceText}"`}</Text>

                  <Button
                    size="md"
                    variant="solid"
                    className="mt-4 bg-tertiary-500"
                    style={{ borderRadius: 10 }}
                    onPress={handleNextOrFinish}
                    testID="next-cta"
                  >
                    <ButtonText className="text-black">
                      {nextCtaLabel} <Text style={{ fontSize: 17 }}>➔</Text>
                    </ButtonText>
                  </Button>
                </CenteredCard>
              ) : (
                // Feedback with accordions
                <ScrollView className="flex-1" contentContainerStyle={{ paddingTop: 100, paddingBottom: 120 }}>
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
                    <CustomAccordion title="Potential Issues" style="mb-3">
                      {speechResult.potentialIssues.map((issue, index) => (
                        <AccordionContentText key={index} className="text-[17px]">
                          {`\u2022 ${issue}`}
                        </AccordionContentText>
                      ))}
                    </CustomAccordion>

                    <PhonemeErrorsAccordion analysisResultData={speechResult} />

                    <Button
                      size="md"
                      variant="solid"
                      className="mt-4 bg-tertiary-500"
                      style={{ borderRadius: 10 }}
                      onPress={handleNextOrFinish}
                      testID="next-cta"
                    >
                      <ButtonText className="text-black">
                        {nextCtaLabel} <Text style={{ fontSize: 17 }}>➔</Text>
                      </ButtonText>
                    </Button>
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
                  <View className="w-full items-center" />
                </Alert>
              </CenteredCard>
            )}
          </>
        )}

        {/* Coach / You bottom bar */}
        {showNext && !showExitDialog && speechResult && (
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
