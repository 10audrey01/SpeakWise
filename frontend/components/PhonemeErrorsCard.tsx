import React, { useCallback } from 'react';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { useAudioPlayer } from 'expo-audio';
import { View } from 'react-native';
import { AnalysisResultData, PhonemeError } from '../types/AnalysisResultData';
import { phonemeAudios } from '../utils/PhonemeUtils';
import { Button, ButtonText } from './ui/button';
import { HighlightedText } from './HighlightedText';
import { CustomCard, CustomCardText } from './CustomCard';
import { Text } from 'react-native';

/**
 * Filter out duplicate phoneme errors based on intended and given values.
 * @param errors - Array of phoneme errors to filter.
 * @returns Array of unique phoneme errors.
 */
const getUniquePhonemeErrors = (errors: PhonemeError[]): PhonemeError[] => {
  const addedErrors = new Set<string>();
  return errors.filter((error) => {
    const key = `${error.intended}-${error.given}-${error.position}`;
    if (addedErrors.has(key)) {
      return false;
    }
    addedErrors.add(key);
    return true;
  });
};

/**
 * PhonemeErrorsCard component displays a card of unique phoneme errors in the format:
 * • "given" instead of "intended"
 * Target:
 * [reference text]
 * You:
 * [user's spoken text]
 *
 * @param param0 - The props for the component.
 * @returns The rendered component.
 */
export default function PhonemeErrorsCard({ analysisResultData }: { analysisResultData: AnalysisResultData }) {
  // Create players for all phonemes in mapping
  const player = useAudioPlayer();
  const uniqueErrors = getUniquePhonemeErrors(analysisResultData.phonemeErrors);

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
            numberOfLines={1}
            adjustsFontSizeToFit={true}
            text={`\u2022 "${error.given}" instead of "${error.intended}" (at position ${error.position})`}
          />
          <Button
            size="sm"
            variant="solid"
            action="primary"
            className="-mt-2 flex-row items-center self-start px-3 py-1 mb-3"
            style={{ backgroundColor: '#512888', minWidth: 75 }}
            onPress={() => {
              console.log(`Coach button clicked for error: given="${error.given}", intended="${error.intended}"`);
              playPhonemeSound(error.intended);
            }}
          >
            <View className="w-[30px] items-center justify-center">
              <ButtonText className="text-[13px] font-semibold text-white">{`"${error.intended}"`}</ButtonText>
            </View>
            <View className="ml-2">
              <FontAwesome name="volume-up" size={15} color="white" />
            </View>
          </Button>
        </View>
      ))}

      <CustomCardText text="Target:"/>
      <Text className="mb-6 text-[18px] tracking-wide text-typography-700">
        <HighlightedText
          text={analysisResultData.referenceText}
          phonemeTranscription={analysisResultData.phonemeTranscription}
          errors={uniqueErrors}
          mode="target"
        />
      </Text>

      <CustomCardText text="You:"/>
      <Text className="mb-2 text-[18px] tracking-wide text-typography-700">
        <HighlightedText
          text={analysisResultData.referenceText}
          phonemeTranscription={analysisResultData.phonemeTranscription}
          errors={uniqueErrors}
          mode="spoken"
        />
      </Text>
    </CustomCard>
  );
}