/**
 * RecordingControls renders UI for recording, playback, and analysis actions, as
 * well as managing the associated state and interactions.
 */
import React, { useState } from 'react';
import { View, Text } from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Audio } from 'expo-av';
import CustomButton from './CustomButton';
import { setAudioModeAsync } from 'expo-audio';

/**
 * Props for the RecordingControls component.
 *
 * @property onAnalyse Invoked when the user presses "Get Feedback".
 * @property recorder Expo Audio recorder instance.
 * @property recorderState State object for the recorder (isRecording, etc).
 * @property recordingUri URI of the current recording.
 * @property setRecordingUri Setter for recording URI.
 * @property recordingCompleted True if recording is finished.
 * @property setRecordingCompleted Setter for recordingCompleted.
 */
type RecordingControlsProps = {
  onAnalyse: () => void;
  recorder: any;
  recorderState: any;
  recordingUri: string | null;
  setRecordingUri: (uri: string | null) => void;
  recordingCompleted: boolean;
  setRecordingCompleted: (val: boolean) => void;
};

/**
 * RecordingControls renders UI for recording, playback, and analysis actions.
 *
 * Responsibilities:
 * - Handles recording and playback using expo-audio and expo-av
 * - Manages state for recording and playback
 * - Renders buttons for record, play, and feedback actions
 *
 * @param props Component props
 * @returns React.ReactElement
 */
export default function RecordingControls({
  recorder,
  recorderState,
  recordingUri,
  setRecordingUri,
  recordingCompleted,
  setRecordingCompleted,
  onAnalyse,
}: RecordingControlsProps) {
  const [soundObj, setSoundObj] = useState<any>(null);

  /**
   * Requests microphone permissions and sets up audio mode for recording.
   *
   * @returns {Promise<boolean>} True if permissions granted and audio mode set, false otherwise.
   */
  const setupAudio = async (): Promise<boolean> => {
    const { granted } = await Audio.requestPermissionsAsync();
    if (!granted) return false;
    await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
    return true;
  };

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
   * Starts a new recording session.
   * - Stops any ongoing playback
   * - Requests permissions and configures audio
   * - Prepares the recorder and begins recording
   */
  const handleRecord = async () => {
    await stopPlayback();
    const ok = await setupAudio();
    if (!ok) return console.log('Microphone permission denied');
    await recorder.prepareToRecordAsync();
    recorder.record();
    setRecordingCompleted(false);
  };

  /**
   * Stops the current recording and captures the resulting file URI.
   * Marks the recording as completed so UI actions become enabled.
   */
  const handleStopRecording = async () => {
    recorder.stop();
    setRecordingUri(recorder.uri);
    setRecordingCompleted(true);
  };

  /**
   * Plays back the user's recording (if available).
   * Safely unloads any previous sound instance before creating/playing a new one.
   */
  const handlePlay = async () => {
    if (!recordingUri) return;
    if (soundObj) {
      await soundObj.unloadAsync();
      setSoundObj(null);
    }
    const { sound } = await Audio.Sound.createAsync({ uri: recordingUri });
    setSoundObj(sound);
    await sound.playAsync();
  };

  return (
    <View className="mt-4 flex w-full self-center">
      {/* Status text: show "Listening..." while recording, "Listening Completed" after, or blank */}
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

      {/* Record and Play buttons */}
      <View className="flex-row items-center justify-center">
        {/* Record/Stop button: toggles recording state */}
        <CustomButton
          text={recorderState.isRecording ? 'Stop' : recordingUri ? 'Re-record' : 'Record'}
          textClassName="mr-2 font-medium text-xl text-black overflow-hidden"
          onPress={recorderState.isRecording ? handleStopRecording : handleRecord}
          pressedBg="bg-tertiary-600"
          defaultBg="bg-tertiary-500"
          iconName={recorderState.isRecording ? 'stop.fill' : 'microphone.fill'}
          className="mr-4 flex-1"
          testID="record-button"
        />
        {/* Play button: enabled only if a completed recording exists */}
        <CustomButton
          text="Play"
          textClassName="mr-2 font-medium text-xl text-black"
          onPress={handlePlay}
          className={`flex-1 ${recordingUri && recordingCompleted ? '' : 'opacity-60'}`}
          pressedBg="bg-tertiary-600"
          defaultBg="bg-tertiary-500"
          iconName="play.fill"
          disabled={!(recordingUri && recordingCompleted)}
        />
      </View>

      {/* Get Feedback button: enabled only if a completed recording exists */}
      <View className="flex-shrink flex-row justify-center">
        <CustomButton
          text="Get Feedback"
          textClassName="mr-2 font-medium text-xl text-black"
          onPress={onAnalyse}
          className={`mt-4 flex-1 ${recordingUri && recordingCompleted ? '' : 'opacity-60'}`}
          pressedBg="bg-tertiary-600"
          defaultBg="bg-tertiary-500"
          iconName="arrow.forward"
          disabled={!(recordingUri && recordingCompleted)}
        />
      </View>
    </View>
  );
}
