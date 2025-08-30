import { View } from 'react-native';
import { AnalysisResultData, PhonemeError } from '../types/AnalysisResultData';
import CustomAccordion from './CustomAccordion';
import { AccordionContentText } from './ui/accordion';
import { Button, ButtonIcon, ButtonText } from './ui/button';
import { PlayIcon } from './ui/icon';

/**
 * Filter out duplicate phoneme errors based on intended and given values.
 * @param errors - Array of phoneme errors to filter.
 * @returns Array of unique phoneme errors.
 */
const getUniquePhonemeErrors = (errors: PhonemeError[]): PhonemeError[] => {
  const addedErrors = new Set<string>();
  return errors.filter((error) => {
    const key = `${error.intended}-${error.given}`;
    if (addedErrors.has(key)) {
      return false;
    }
    addedErrors.add(key);
    return true;
  });
};

/**
 * PhonemeErrorsAccordian component displays an accordian of unique phoneme errors in the format:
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
  return (
    <CustomAccordion title="Phoneme Errors">
      {getUniquePhonemeErrors(analysisResultData.phonemeErrors).map((error, index) => (
        <View key={index} className="mb-6">
          <AccordionContentText className="mb-2 text-[17px]">
            {`\u2022 "${error.given}" instead of "${error.intended}"`}
          </AccordionContentText>
          <Button
            size="sm"
            variant="solid"
            action="primary"
            className="flex-row items-center self-start px-3 py-1"
            style={{
              backgroundColor: '#512888',
              marginLeft: 0,
            }}
            onPress={() => {
              console.log(`Coach button clicked for error: given="${error.given}", intended="${error.intended}"`);
            }}
          >
            <ButtonText className="text-[13px] font-semibold text-white">Coach</ButtonText>
            <ButtonIcon as={PlayIcon} className="ml-1 h-3.5 w-3.5" fill="transparent" />
          </Button>
        </View>
      ))}
      <AccordionContentText className="mb-2 text-[17px]">Target:</AccordionContentText>
      <AccordionContentText className="mb-6 text-[17px]">{analysisResultData.referenceText}</AccordionContentText>
      <AccordionContentText className="mb-2 text-[17px]">You:</AccordionContentText>
      <AccordionContentText className="mb-2 text-[17px]">{analysisResultData.referenceText}</AccordionContentText>
    </CustomAccordion>
  );
}
