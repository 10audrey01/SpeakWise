import { View } from 'react-native';
import { AnalysisResultData, PhonemeError } from '../types/AnalysisResultData';
import CustomAccordion from './CustomAccordion';
import { AccordionContentText } from './ui/accordion';
import { Button, ButtonGroup, ButtonIcon, ButtonText } from './ui/button';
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
        <View key={index} className="mb-8">
          <AccordionContentText className="text-[17px]">
            {`\u2022 "${error.given}" instead of "${error.intended}"`}
          </AccordionContentText>
          <ButtonGroup>
            <Button
              size="sm"
              variant="solid"
              action="primary"
              className="bg-primary-500"
              style={{
                backgroundColor: '#512888',
                marginTop: 8,
                paddingHorizontal: 12,
                paddingVertical: 6,
                flexDirection: 'row',
                alignItems: 'center',
              }}
            >
              <ButtonText>Coach</ButtonText>
              <ButtonIcon as={PlayIcon} fill="transparent"></ButtonIcon>
            </Button>
          </ButtonGroup>
        </View>
      ))}
      <AccordionContentText className="mb-2 text-[17px]">Target:</AccordionContentText>
      <AccordionContentText className="mb-6 text-[17px]">{analysisResultData.referenceText}</AccordionContentText>
      <AccordionContentText className="mb-2 text-[17px]">You:</AccordionContentText>
      <AccordionContentText className="mb-2 text-[17px]">{analysisResultData.referenceText}</AccordionContentText>
    </CustomAccordion>
  );
}
