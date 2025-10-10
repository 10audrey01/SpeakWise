/**
 * PhonemeErrorsCard lists unique phoneme errors and offers quick playback for target phonemes.
 */
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { useAudioPlayer } from 'expo-audio';
import React, { useCallback } from 'react';
import { Text, View } from 'react-native';
import { AnalysisCompletedResponse, AnalysisError } from '../types/AnalysisResultData';
import { phonemeAudios } from '../utils/PhonemeUtils';
import { CustomCard, CustomCardText } from './CustomCard';
import { HighlightedText } from './HighlightedText';
import { Button, ButtonText } from './ui/button';
import CustomButton from './CustomButton';
import { Icon } from './ui/icon';
import { IconSymbol } from './ui/IconSymbol';

/**
 * Filter out duplicate errors based on expected and observed values.
 * @param errors - Array of errors to filter.
 * @returns Array of unique errors.
 */
/**
 * Filters out duplicate errors, keyed by expected, observed, and phoneme index.
 */
const getUniqueErrors = (errors: AnalysisError[]): AnalysisError[] => {
  const added = new Set<string>();
  return errors.filter((error) => {
    const key = `${error.expected}-${error.observed}-${error.phonemeIndex}`;
    if (added.has(key)) {
      return false;
    }
    added.add(key);
    return true;
  });
};

/**
 * PhonemeErrorsCard component displays a card of unique phoneme errors in the format:
 * • "observed" instead of "expected"
 */
/** Props for {@link PhonemeErrorsCard}. */
type PhonemeErrorsCardProps = { readonly analysis: AnalysisCompletedResponse };

/**
 * Displays phoneme-level feedback with an option to play the correct phoneme sound.
 */
export default function PhonemeErrorsCard({ analysis }: PhonemeErrorsCardProps) {
  const player = useAudioPlayer();
  const uniqueErrors = getUniqueErrors(analysis.errors);

  const playPhonemeSound = useCallback(
    (phoneme: string) => {
      const audioSrc = phonemeAudios[phoneme];
      if (audioSrc) {
        player.seekTo(0);
        player.replace(audioSrc);
        player.play();
      }
    },
    [player],
  );

  return (
    <CustomCard title="Phoneme Errors">
      {uniqueErrors.map((error, index) => (
        <View key={index} className="mb-3 flex flex-col gap-2">
          <CustomCardText
            text={`\u2022 "${error.observed}" instead of "${error.expected}" (word ${error.wordIndex + 1}, phoneme ${error.phonemeIndex + 1})`}
          />
          <Button
            size="sm"
            variant="solid"
            action="primary"
            className="-mt-2 mb-3 h-auto flex-row items-center self-start px-3 py-1"
            style={{ backgroundColor: '#512888', minWidth: 75 }}
            onPress={() => {
              playPhonemeSound(error.expected);
            }}
          >
            <View className="items-center justify-center">
              <ButtonText className="text-base font-semibold text-white">{`"${error.expected}"`}</ButtonText>
            </View>
            <IconSymbol name="speaker.wave.2" size={16} color="white" />
          </Button>
        </View>
      ))}

      <CustomCardText text="Target:" />
      <Text className="mb-6 text-lg tracking-wide text-typography-700">
        <HighlightedText
          text={analysis.referenceText}
          errors={analysis.errors}
          graphemeAlignment={analysis.graphemeAlignment}
          mode="target"
        />
      </Text>

      <CustomCardText text="You:" />
      <Text className="mb-2 text-lg tracking-wide text-typography-700">
        <HighlightedText
          text={analysis.referenceText}
          errors={analysis.errors}
          graphemeAlignment={analysis.graphemeAlignment}
          mode="spoken"
        />
      </Text>
    </CustomCard>
  );
}
