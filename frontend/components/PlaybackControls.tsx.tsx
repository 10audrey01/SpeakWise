/**
 * PlaybackControls renders bottom bar controls for speech feedback.
 * This includes:
 * - "Coach" button to play reference text using TTS
 * - "You" button to play back user's recording
 */
import React, { useState } from 'react';
import * as Speech from 'expo-speech';
import { View, StyleSheet } from 'react-native';
import CustomButton from './CustomButton';
import { Audio } from 'expo-av';

/**
 * Props for the PlaybackControls component.
 *
 * @property referenceText The reference text to play via TTS (Coach button).
 * @property recordingUri The URI of the user's recording to play (You button).
 * @property coachDisabled Optionally disables the Coach button.
 * @property youDisabled Optionally disables the You button.
 * @property bottomInset Optional bottom padding for safe area.
 */
type PlaybackControlsProps = {
  referenceText?: string;
  recordingUri?: string | null;
  coachDisabled?: boolean;
  youDisabled?: boolean;
  bottomInset?: number;
};

/**
 * UI rendering playback controls for speech feedback.
 *
 * Responsibilities:
 * - Plays reference text using TTS (Coach button)
 * - Plays back user's recording (You button)
 * - Handles button disabling and bottom inset for safe area
 *
 * @param props Component props
 * @returns React.ReactElement
 */
export default function PlaybackControls({
  referenceText,
  recordingUri,
  coachDisabled = false,
  youDisabled = false,
  bottomInset = 0,
}: PlaybackControlsProps) {
  const [soundObj, setSoundObj] = useState<Audio.Sound | null>(null);

  /**
   * Speaks the provided text using Expo Speech.
   * Safe no-op for empty/undefined strings and contains a try/catch to avoid crashing the modal.
   */
  const speakText = async (text?: string) => {
    const toSpeak = (text ?? '').trim();
    if (!toSpeak) return;
    try {
      Speech.stop();
      Speech.speak(toSpeak, { language: 'en-US', pitch: 1.0, rate: 1.0 });
    } catch (e) {
      console.warn('TTS error:', e);
    }
  };

  /**
   * Plays the user's recording if available.
   * @returns {Promise<void>}
   */
  const playRecording = async () => {
    if (!recordingUri) {
      console.log('No recording available');
      return;
    }

    try {
      if (soundObj) {
        await soundObj.stopAsync();
        await soundObj.unloadAsync();
        setSoundObj(null);
      }

      const { sound } = await Audio.Sound.createAsync({ uri: recordingUri });
      setSoundObj(sound);
      await sound.playAsync();
    } catch (e) {
      console.warn('Error playing recording:', e);
    }
  };

  // Handlers for button presses
  const handleCoachPress = () => speakText(referenceText);
  const handleYouPress = () => playRecording();
  return (
    <View
      style={[styles.container, { paddingBottom: bottomInset > 0 ? bottomInset : 12 }]}
      testID="analysis-bottom-bar"
    >
      <View className="flex-row gap-8">
        <CustomButton
          text="Coach"
          textClassName="font-medium text-lg text-white"
          onPress={handleCoachPress}
          className="flex-1"
          disabled={coachDisabled}
          testID="btn-coach"
          iconName="speaker.wave.2"
          iconSize={20}
          pressedBg="bg-secondary-600"
          defaultBg="bg-secondary-500"
        />

        <CustomButton
          text="You"
          textClassName="font-medium text-lg text-white"
          onPress={handleYouPress}
          className="flex-1"
          disabled={youDisabled}
          testID="btn-you"
          iconName="speaker.wave.2"
          iconSize={20}
          pressedBg="bg-secondary-600"
          defaultBg="bg-secondary-500"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'white',
    paddingTop: 12,
    paddingLeft: 16,
    paddingRight: 16,
    elevation: 6,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.1)',
  },
});
