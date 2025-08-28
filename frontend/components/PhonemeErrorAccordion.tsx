import { AccordionContentText } from './ui/accordion';
import { AnalysisResultData, PhonemeError } from '../types/AnalysisResultData';
import CustomAccordion from './CustomAccordion';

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
        <AccordionContentText key={index} className="mb-8 text-[17px]">
          {`\u2022 "${error.given}" instead of "${error.intended}"`}
        </AccordionContentText>
      ))}
      <AccordionContentText className="mb-2 text-[17px]">Target:</AccordionContentText>
      <AccordionContentText className="mb-6 text-[17px]">{analysisResultData.referenceText}</AccordionContentText>
      <AccordionContentText className="mb-2 text-[17px]">You:</AccordionContentText>
      <AccordionContentText className="mb-2 text-[17px]">{analysisResultData.referenceText}</AccordionContentText>
    </CustomAccordion>
  );
}
