import CenteredCard from '@/components/CenteredCard';
import { HighlightedText } from '@/components/HighlightedText';
import PhonemeErrorsCard from '@/components/PhonemeErrorsCard';
import { Button, ButtonText } from '@/components/ui/button';
import useSpeechAnalysis from '@/hooks/useSpeechAnalysis';
import { AnalysisCompletedResponse } from '@/types/AnalysisResultData';
import { createConfirmationAlert } from '@/utils/ConfirmationAlertUtils';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import FontAwesome5 from '@expo/vector-icons/FontAwesome5';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { AudioModule, RecordingPresets, setAudioModeAsync, useAudioRecorder, useAudioRecorderState } from 'expo-audio';
import { Audio } from 'expo-av';
import * as Speech from 'expo-speech';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ChatBubble from './ChatBubble';
import { CustomCard, CustomCardText } from './CustomCard';
import SemiCircleProgressBar from './SemiCircleProgressBar';
import { IconSymbol } from './ui/IconSymbol';
import { Progress, ProgressFilledTrack } from '@/components/ui/progress';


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
  const { analyseSpeech, isLoading, error } = useSpeechAnalysis();
  const [showNext, setShowNext] = useState<boolean>(false);
  const [speechResult, setSpeechResult] = useState<AnalysisCompletedResponse | null>(null);
  const [promptCounter, setPromptCounter] = useState<number>(0);
  const [currentPrompt, setCurrentPrompt] = useState<string>('');

  // expo-audio hooks
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const recorderState = useAudioRecorderState(recorder);

  const [recordingUri, setRecordingUri] = useState<string | null>(null);
  const [soundObj, setSoundObj] = useState<any>(null);

  // Separate state to track if recording has been completed to display appropriate UI
  const [recordingCompleted, setRecordingCompleted] = useState(false);

  const exitConfirmationAlert = () =>
    createConfirmationAlert({
      title: 'Are you sure you want to exit?',
      message: 'If you exit now, you might miss feedback from the remaining prompts.',
      onConfirm: handleConfirmExit,
    });

  const errorAnalysingAlert = () =>
    createConfirmationAlert({
      title: 'Error Analysing Speech',
      message: 'There was an error analysing your speech. Please try again.',
      confirmText: 'Try Again',
      cancelText: 'Go Back',
      onConfirm: handleAnalyseSpeech,
      onCancel: () => setShowNext(false),
    });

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

  // Watch for updates to error state from useSpeechAnalysis
  useEffect(() => {
    if (speechResult === null && showNext && !isLoading && error) {
      errorAnalysingAlert();
    }
  }, [speechResult, isLoading, showNext, error]);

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
      const result = await analyseSpeech(currentPrompt, audioFile);
      if (!visible) return; // abort if modal closed during analysis

      console.log(result);
      setSpeechResult(result);
      setShowNext(true);
    } catch (error) {
      // This error is already handled by the useEffect which shows the errorAnalysingAlert based on states
      console.log('Error analysing speech:');
    }
  };

  const handleConfirmExit = async () => {
    await stopPlayback();
    if (recorderState.isRecording) {
      recorder.stop();
    }
    setShowNext(false);
    setSpeechResult(null);
    setRecordingUri(null);
    setRecordingCompleted(false);
    setPromptCounter(0);
    onClose();
  };

  const isLastPrompt = promptCounter >= (prompts.length ? prompts.length - 1 : 0);
  const progressValue = prompts.length > 0 ? ((promptCounter + 1) / prompts.length) * 100 : 0;
  const nextCtaLabel = isLastPrompt ? 'Finish Practising' : 'Next Prompt';

  const handleNextOrFinish = async () => {
    await stopPlayback();
    if (recorderState.isRecording) {
      recorder.stop();
    }

    if (isLastPrompt) {
      // End session
      handleConfirmExit();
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

  // Helper function to change the content padding of the ScrollView based on loading state
  const getContentPadding = () => {
    if (isLoading) {
      return { paddingTop: 180, paddingBottom: 120, flexGrow: 1 };
    }
    return { paddingTop: 180, paddingBottom: 80, flexGrow: 1 };
  };

  return (
    <Modal
      animationType="slide"
      presentationStyle="pageSheet"
      statusBarTranslucent
      visible={visible}
      testID="analysis-modal"
      onRequestClose={exitConfirmationAlert}
    >
      <ScrollView className="flex-1" contentContainerStyle={getContentPadding()} style={{ backgroundColor: 'white' }}>
        {/* Decorative circles */}
        <View style={[styles.circlesContainer, { top: insets.top + 75, right: insets.right }]}>
          <View style={styles.circleOne} />
          <View style={styles.circleTwo} />
        </View>

        {/* Close button */}
        <Pressable
          android_ripple={{ color: '#e5e5e5' }}
          onPress={exitConfirmationAlert}
          style={{
            position: 'absolute',
            top: Platform.OS === 'ios' ? insets.top - 40 : insets.top + 10,
            left: insets.left + 16,
            zIndex: 1,
            backgroundColor: 'transparent',
            height: 70,
          }}
          testID="close-modal"
        >
          {({ pressed }) => (
            <View className={pressed ? 'opacity-50' : 'opacity-100'}>
              <IconSymbol size={44} name="xmark.circle" color="black" />
            </View>
          )}
        </Pressable>

        {/* Idle state: start analysis */}
        {!isLoading && !showNext && (
          <View className="h-full w-full flex-1 justify-between">
            {/* Instruction */}
            <CenteredCard>
              <ChatBubble bubbleColour="#FFCC0166" style={{ width: '100%' }}>
                <Text className="text-center font-medium text-2xl">Record yourself saying:</Text>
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
                    variant="solid"
                    className="h-auto min-h-[64px] flex-1 rounded-2xl bg-tertiary-500 p-4"
                    onPress={recorderState.isRecording ? handleStopRecording : handleRecord}
                    testID="record-button"
                  >
                    <ButtonText className="mr-2 flex-shrink font-medium text-xl text-black">
                      {recorderState.isRecording ? 'Stop' : recordingUri ? 'Re-record' : 'Record'}
                    </ButtonText>
                    <FontAwesome name={recorderState.isRecording ? 'stop' : 'microphone'} size={24} color="black" />
                  </Button>
                  <Button
                    variant="solid"
                    className={
                      'h-auto min-h-[64px] flex-1 flex-shrink rounded-2xl bg-tertiary-500 p-4' +
                      (recordingUri && recordingCompleted ? '' : ' opacity-50')
                    }
                    onPress={handlePlay}
                    disabled={!(recordingUri && recordingCompleted)}
                  >
                    <ButtonText className="mr-2 font-medium text-xl text-black">Play</ButtonText>
                    <FontAwesome name="play" size={24} color="black" />
                  </Button>
                </View>
                <View className="flex-shrink flex-row justify-center">
                  <Button
                    variant="solid"
                    className={
                      'mt-8 h-auto min-h-[64px] w-full self-center rounded-2xl bg-tertiary-500 p-4' +
                      (recordingUri && recordingCompleted ? '' : ' opacity-50')
                    }
                    onPress={handleAnalyseSpeech}
                    disabled={!(recordingUri && recordingCompleted)}
                  >
                    <ButtonText className="flex-shrink font-medium text-xl text-black">
                      Confirm & get feedback
                    </ButtonText>
                    <FontAwesome5 name="check-double" size={24} color="black" />
                  </Button>
                </View>
              </View>
            </CenteredCard>
          </View>
        )}

        {/* Loading state */}
        {isLoading && (
          <CenteredCard centerStyle="flex-1">
            <Text className="text-center font-heading text-3xl">Analysing your speech...</Text>
            <ActivityIndicator size={48} color="gray" className="mt-4" testID="loading-indicator" />
          </CenteredCard>
        )}

        {/* Results */}
        {showNext && speechResult && (
          <>
            {speechResult.result.isCorrect ? (
              // Success (perfect pronunciation)
              <>
                <CenteredCard>
                  <Text className="text-center font-heading text-3xl" testID="analysis-complete">
                    Well Done!
                  </Text>
                  <Text className="text-center font-medium text-lg">You pronounced that perfectly.</Text>

                  <SemiCircleProgressBar score={speechResult.result.overallScore} size={220} strokeWidth={14} />

                  <Text className="text-center font-heading text-3xl">{`"${speechResult.referenceText}"`}</Text>
                  <Button
                    size="md"
                    variant="solid"
                    className="mt-4 h-auto rounded-2xl bg-tertiary-500 p-4"
                    onPress={handleNextOrFinish}
                    testID="next-cta"
                  >
                    <ButtonText className="text-black">
                      {nextCtaLabel} <Text style={{ fontSize: 17 }}>➔</Text>
                    </ButtonText>
                  </Button>
                  <Progress value={progressValue} size="sm" orientation="horizontal" testID='prompt-progress'> 
                    <ProgressFilledTrack className="bg-[#512888]" /> 
                  </Progress>

                </CenteredCard>
              </>
            ) : (
              // Feedback with accordions
              <>
                <CenteredCard>
                  <Text className="text-center font-heading text-3xl" testID="analysis-complete">
                    Your feedback:
                  </Text>

                  <SemiCircleProgressBar score={speechResult.result.overallScore} size={200} strokeWidth={14} />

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
                    {speechResult.result.potentialIssues.map((issue, index) => (
                      <CustomCardText key={index} text={`\u2022 ${issue}`} />
                    ))}
                  </CustomCard>

                  <PhonemeErrorsCard analysis={speechResult} />

                  <Button
                    size="md"
                    variant="solid"
                    className="mt-4 h-auto rounded-2xl bg-tertiary-500 p-4"
                    onPress={handleNextOrFinish}
                    testID="next-cta"
                  >
                    <ButtonText className="text-black">
                      {nextCtaLabel} <Text style={{ fontSize: 17 }}>➔</Text>
                    </ButtonText>
                  </Button>
                  <Progress value={progressValue} size="sm" orientation="horizontal" testID='prompt-progress'> 
                    <ProgressFilledTrack className="bg-[#512888]"/> 
                  </Progress>
                </CenteredCard>
              </>
            )}
          </>
        )}
      </ScrollView>

      {/* Coach / You bottom bar */}
      {showNext && speechResult && (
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
              className="flex-1 items-center justify-center rounded-2xl bg-[#512888]"
              testID="btn-coach"
            >
              <ButtonText size="md" className="font-semibold text-white">
                Coach
              </ButtonText>
              <FontAwesome name="volume-up" size={20} color="white" />
            </Button>

            <Button
              action="primary"
              size="lg"
              onPress={handleYouPress}
              disabled={youIsDisabled}
              className="flex-1 items-center justify-center rounded-2xl bg-[#512888]"
              testID="btn-you"
            >
              <ButtonText size="md" className="font-semibold text-white">
                You
              </ButtonText>
              <FontAwesome name="volume-up" size={20} color="white" />
            </Button>
          </View>
        </View>
      )}
    </Modal>
  );
}

const styles = StyleSheet.create({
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
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'white',
    paddingTop: 12,
    paddingLeft: 16,
    paddingRight: 16,
    elevation: 6,
    borderTopWidth: 1, // simulate a top drophadow since android doesn't support flipping shadow direction
    borderTopColor: 'rgba(0,0,0,0.1)',
  },
  bottomButtons: {
    flexDirection: 'row',
    gap: 12,
  },
});
