/**
 * AnalysisModal orchestrates recording, playback, sending audio to the analysis hook,
 * and presenting feedback (success or detailed phoneme/issues feedback).
 * It maintains its own prompt progression state and exposes onClose for the parent.
 */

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

/**
 * Props for the AnalysisModal component.
 *
 * @property visible Controls whether the modal is shown.
 * @property onClose Invoked when the user exits or finishes the last prompt.
 * @property prompts Ordered list of prompts to practise; the modal advances through them.
 * @property onPressCoach Optional override for the "Coach" button (defaults to TTS of reference text).
 * @property onPressYou Optional override for the "You" button (defaults to playing back the user's recording).
 * @property coachDisabled Optionally disables the Coach button in addition to internal loading state.
 * @property youDisabled Optionally disables the You button in addition to internal loading state.
 */
type AnalysisModalProps = {
  visible: boolean;
  onClose: () => void;
  prompts: string[];
};

/**
 * Modal UI for recording and analysing speech against a set of prompts.
 *
 * Responsibilities:
 * - Manages recording via expo-audio and playback via expo-av
 * - Sends the recording to the `useSpeechAnalysis` hook and renders results
 * - Progresses through provided prompts, calling `onClose` when finished
 *
 * @param props Component props
 * @returns React.ReactElement
 */
export default function AnalysisModal({ visible, onClose, prompts }: AnalysisModalProps) {
  const insets = useSafeAreaInsets();
  const { analyseSpeech, isLoading, error } = useSpeechAnalysis();

  // UI control flags
  const [showNext, setShowNext] = useState<boolean>(false);

  // Analysis result from backend (null until analysis completes)
  const [speechResult, setSpeechResult] = useState<AnalysisCompletedResponse | null>(null);

  // Prompt navigation state: index and current text
  const [promptCounter, setPromptCounter] = useState<number>(0);
  const [currentPrompt, setCurrentPrompt] = useState<string>('');

  // expo-audio hooks (recorder and recorder state)
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const recorderState = useAudioRecorderState(recorder);

  // Local audio playback/recording state:
  const [recordingUri, setRecordingUri] = useState<string | null>(null);
  const [soundObj, setSoundObj] = useState<any>(null);

  // Tracks whether a recording lifecycle has finished (used to enable UI buttons)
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
      // Reset session state whenever modal opens. This ensures a fresh UX each time the modal becomes visible
      setShowNext(false);
      setSpeechResult(null);
      setRecordingUri(null);
      setRecordingCompleted(false);

      // Reset to first prompt when newly opened
      setPromptCounter(0);
    }
  }, [visible]);

  // When analysis reports an error (via hook), trigger an alert once we've reached the post-analysis state.
  useEffect(() => {
    if (speechResult === null && showNext && !isLoading && error) {
      errorAnalysingAlert();
    }
  }, [speechResult, isLoading, showNext, error]);

  // Keep currentPrompt in sync with promptCounter and prompts prop.
  useEffect(() => {
    if (prompts[promptCounter]) {
      setCurrentPrompt(prompts[promptCounter]);
    } else {
      setCurrentPrompt('');
    }
  }, [promptCounter, prompts]);

  /**
   * Stops and unloads playback if a sound instance is active.
   * Useful when switching between actions to avoid overlapping audio.
   */
  const stopPlayback = async () => {
    if (soundObj) {
      await soundObj.stopAsync();
      await soundObj.unloadAsync();
      setSoundObj(null);
    }
  };

  /**
   * Sends the recorded audio to the analysis hook and updates local result state.
   * Safeguards against missing recordings and modal visibility changes during async work.
   */
  const handleAnalyseSpeech = async () => {
    try {
      await stopPlayback();
      if (!recorder.uri) {
        setSpeechResult(null); // mark error state (no recording)
        return;
      }
      setShowNext(false);
      if (!visible) return;

      const audioFile = { uri: recorder.uri, name: 'user-recording.wav', type: 'audio/wav' };
      const result = await analyseSpeech(currentPrompt, audioFile);
      if (!visible) return; // abort if modal closed while waiting
      setSpeechResult(result);
      setShowNext(true);
    } catch {
      // error flow is handled by the error effect that shows the alert based on `error` from the hook.
    }
  };

  /**
   * Confirms exit by stopping audio, resetting session state, and invoking `onClose`.
   */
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

  /**
   * Advances to the next prompt, or finishes the session if on the last prompt.
   * Ensures any active recording or playback is stopped and per-prompt state is reset.
   */
  const handleNextOrFinish = async () => {
    await stopPlayback();
    if (recorderState.isRecording) {
      recorder.stop();
    }

    if (isLastPrompt) {
      handleConfirmExit();
      return;
    }

    // Prepare UI for the next prompt without closing the modal.
    setShowNext(false);
    setSpeechResult(null);
    setRecordingUri(null);
    setRecordingCompleted(false);
    setPromptCounter((c) => Math.min(c + 1, prompts.length - 1));
  };

  /**
   * Computes ScrollView contentContainerStyle padding based on loading state
   * to keep layout vertically balanced across states.
   */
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

        {/* Idle state: start analysis (recording UI and confirm button) */}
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

            {/* Recording controls */}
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

        {/* Loading state: show analysis progress */}
        {isLoading && (
          <CenteredCard centerStyle="flex-1">
            <Text className="text-center font-heading text-3xl">Analysing your speech...</Text>
            <ActivityIndicator size={48} color="gray" className="mt-4" testID="loading-indicator" />
          </CenteredCard>
        )}

        {/* Results: either perfect pronunciation success OR detailed feedback */}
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

      {/* Coach / You bottom bar (appears after results) */}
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
