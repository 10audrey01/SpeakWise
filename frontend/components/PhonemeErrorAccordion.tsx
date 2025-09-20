import React, { useCallback } from 'react';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { useAudioPlayer } from 'expo-audio';
import { View } from 'react-native';
import { AnalysisResultData, PhonemeError } from '../types/AnalysisResultData';
import { phonemeAudios } from '../utils/PhonemeUtils';
import CustomAccordion from './CustomAccordion';
import { AccordionContentText } from './ui/accordion';
import { Button, ButtonText } from './ui/button';
import { HighlightedText } from './HighlightedText';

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
 * PhonemeErrorsAccordion component displays an accordion of unique phoneme errors in the format:
 * • "given" instead of "intended"
 * Target:
 * [reference text]
 * You:
 * [user's spoken text]
 *
 * @param param0 - The props for the component.
 * @returns The rendered component.
 */
export default function PhonemeErrorsAccordion({ analysisResultData }: { analysisResultData: AnalysisResultData }) {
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
    <CustomAccordion title="Phoneme Errors">
      {uniqueErrors.map((error, index) => (
        <View key={index} className="mb-3 flex flex-col gap-2">
          <AccordionContentText className="text-[17px]" numberOfLines={1} adjustsFontSizeToFit> 
            {`\u2022 "${error.given}" instead of "${error.intended}" (at position ${error.position})`}
          </AccordionContentText>
          <Button
            size="sm"
            variant="solid"
            action="primary"
            className="flex-row items-center self-start px-3 py-1"
            style={{ backgroundColor: '#512888', minWidth: 75 }}
            onPress={() => {
              console.log(`Coach button clicked for error: given="${error.given}", intended="${error.intended}"`);
              playPhonemeSound(error.intended);
            }}
          >
            <View className="w-[30px] justify-center items-center">
              <ButtonText className="text-[13px] font-semibold text-white">{`"${error.intended}"`}</ButtonText>
            </View>
            <View className="ml-2">
              <FontAwesome name="volume-up" size={15} color="white" />
            </View>
          </Button>
        </View>
      ))}

      <AccordionContentText className="mb-2 text-[17px]">Target:</AccordionContentText>
      <AccordionContentText className="mb-6 text-[17px]">
        <HighlightedText
          text={analysisResultData.referenceText}
          phonemeTranscription={analysisResultData.phonemeTranscription}
          errors={uniqueErrors}
          mode="target"
        />
      </AccordionContentText>

      <AccordionContentText className="mb-2 text-[17px]">You:</AccordionContentText>
      <AccordionContentText className="mb-2 text-[17px]">
        <HighlightedText
          text={analysisResultData.referenceText}
          phonemeTranscription={analysisResultData.phonemeTranscription}
          errors={uniqueErrors}
          mode="spoken"
        />
      </AccordionContentText>
    </CustomAccordion>
  );
}