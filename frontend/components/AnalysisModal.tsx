import CenteredCard from '@/components/CenteredCard';
import useSpeechAnalysis from '@/hooks/useSpeechAnalysis';
import { AnalysisCompletedResponse } from '@/types/AnalysisResultData';
import { createConfirmationAlert } from '@/utils/ConfirmationAlertUtils';
import { RecordingPresets, useAudioRecorder, useAudioRecorderState } from 'expo-audio';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Modal, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ChatBubble from './ChatBubble';
import { IconSymbol } from './ui/IconSymbol';
import BackgroundCircles from './BackgroundCircles';
import RecordingControls from './RecordingControls';
import AnalysisResultView from './AnalysisResultView';
import PlaybackControls from './PlaybackControls.tsx';
import { Progress, ProgressFilledTrack } from './ui/progress';
import CustomButton from './CustomButton';

type AnalysisModalProps = {
  visible: boolean;
  onClose: () => void;
  prompts: string[];
};

export default function AnalysisModal({ visible, onClose, prompts }: AnalysisModalProps) {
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
        <BackgroundCircles
          style={{ top: insets.top + 75, right: insets.right, zIndex: 1 }}
          circleColor="#512888B3"
          circleOnePosition={{ top: -115, right: -100 }}
          circleTwoPosition={{ top: -210, right: -35 }}
        />

        {/* Close button */}
        <Pressable
          android_ripple={{ color: '#e5e5e5' }}
          onPress={exitConfirmationAlert}
          style={{
            position: 'absolute',
            top: Platform.OS === 'ios' ? insets.top - 40 : insets.top + 10,
            left: insets.left + 16,
            zIndex: 2,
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
              <ChatBubble style={{ width: '100%' }}>
                <Text className="text-center font-medium text-2xl">Record yourself saying:</Text>
              </ChatBubble>
            </CenteredCard>

            {/* Prompt */}
            <CenteredCard>
              <Text className="text-center font-heading text-3xl">{`"${currentPrompt}"`}</Text>
            </CenteredCard>

            {/* Buttons */}
            <CenteredCard>
              <RecordingControls
                onAnalyse={handleAnalyseSpeech}
                recorder={recorder}
                recorderState={recorderState}
                recordingUri={recordingUri}
                setRecordingUri={setRecordingUri}
                recordingCompleted={recordingCompleted}
                setRecordingCompleted={setRecordingCompleted}
              />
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
            <CenteredCard>
              <AnalysisResultView
                speechResult={speechResult}
                progressValue={progressValue}
                onNext={handleNextOrFinish}
                nextLabel={nextCtaLabel}
              />
              {/* Next/Finish button */}
              <CustomButton
                text={nextCtaLabel}
                textClassName="mr-2 font-medium text-xl text-black"
                onPress={handleNextOrFinish}
                className="mb-6 mt-8"
                pressedBg="bg-tertiary-600"
                defaultBg="bg-tertiary-500"
                iconName="arrow.forward"
              />
              {/* Progress bar for prompt completion */}
              <Progress value={progressValue} size="sm" orientation="horizontal" testID="prompt-progress">
                <ProgressFilledTrack className="bg-[#512888]" />
              </Progress>
            </CenteredCard>
          </>
        )}
      </ScrollView>

      {/* Coach / You bottom bar */}
      {showNext && speechResult && (
        <PlaybackControls
          referenceText={speechResult?.referenceText}
          recordingUri={recordingUri}
          bottomInset={insets.bottom}
        />
      )}
    </Modal>
  );
}
