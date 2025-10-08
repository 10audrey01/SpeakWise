import React, { useState } from 'react';
import { View, Text } from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Audio } from 'expo-av';
import CustomButton from './CustomButton';
import { setAudioModeAsync } from 'expo-audio';

type RecordingControlsProps = {
  onAnalyse: () => void;
  recorder: any;
  recorderState: any;
  recordingUri: string | null;
  setRecordingUri: (uri: string | null) => void;
  recordingCompleted: boolean;
  setRecordingCompleted: (val: boolean) => void;
};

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

  const setupAudio = async () => {
    const { granted } = await Audio.requestPermissionsAsync();
    if (!granted) return false;
    await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
    return true;
  };

  const stopPlayback = async () => {
    if (soundObj) {
      await soundObj.stopAsync();
      await soundObj.unloadAsync();
      setSoundObj(null);
    }
  };

  const handleRecord = async () => {
    await stopPlayback();
    const ok = await setupAudio();
    if (!ok) return console.log('Microphone permission denied');
    await recorder.prepareToRecordAsync();
    recorder.record();
    setRecordingCompleted(false);
  };

  const handleStopRecording = async () => {
    recorder.stop();
    setRecordingUri(recorder.uri);
    setRecordingCompleted(true);
  };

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

      <View className="flex-row">
        <CustomButton
          text={recorderState.isRecording ? 'Stop' : recordingUri ? 'Re-record' : 'Record'}
          textClassName="mr-2 flex-shrink font-medium text-xl text-black"
          onPress={recorderState.isRecording ? handleStopRecording : handleRecord}
          pressedBg="bg-tertiary-600"
          defaultBg="bg-tertiary-500"
          iconName={recorderState.isRecording ? 'stop.fill' : 'microphone.fill'}
          className="mr-4 flex-1"
          testID="record-button"
        />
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
