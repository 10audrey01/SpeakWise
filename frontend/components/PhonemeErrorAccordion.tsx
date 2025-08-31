import React from 'react';
import { AnalysisResultData, PhonemeError } from '../types/AnalysisResultData';
import CustomAccordion from './CustomAccordion';
import { AccordionContentText } from './ui/accordion';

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
  const uniqueErrors = getUniquePhonemeErrors(analysisResultData.phonemeErrors);

  return (
    <CustomAccordion title="Phoneme Errors">
      {uniqueErrors.map((error, index) => (
        <AccordionContentText key={index} className="mb-8 text-[17px]">
          {`\u2022 "${error.given}" instead of "${error.intended}" (at position ${error.position})`}
        </AccordionContentText>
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
        <AccordionContentText className="mb-2 text-[17px]">
          <HighlightedText
            text={analysisResultData.referenceText}
            phonemeTranscription={analysisResultData.phonemeTranscription}
            errors={uniqueErrors}
            mode="spoken"
          />
        </AccordionContentText>
      </AccordionContentText>
    </CustomAccordion>
  );
}
