/**
 * AnalysisResultView displays the result of speech analysis for a single prompt.
 * This includes either a success message for perfect pronunciation
 * or detailed feedback with highlighted errors and potential issues.
 * The component also manages the display of progress between prompts.
 */

import { View, Text } from 'react-native';
import SemiCircleProgressBar from './SemiCircleProgressBar';
import { HighlightedText } from '@/components/HighlightedText';
import PhonemeErrorsCard from './PhonemeErrorsCard';
import { CustomCard, CustomCardText } from './CustomCard';
import { Progress, ProgressFilledTrack } from '@/components/ui/progress';
import { AnalysisCompletedResponse } from '@/types/AnalysisResultData';
import CustomButton from './CustomButton';

/**
 * Props for the AnalysisResultView component.
 *
 * @property speechResult The result data from backend speech analysis.
 * @property progressValue Progress bar value (0-100) for prompt completion.
 * @property onNext Invoked when the user presses the CTA button.
 * @property nextLabel Optional label for the CTA button (defaults to "Next Prompt").
 */
type AnalysisResultViewProps = {
  speechResult: AnalysisCompletedResponse;
  progressValue: number;
  onNext: () => void;
  nextLabel?: string;
};

/**
 * Displays the result of speech analysis for a single prompt.
 *
 * Responsibilities:
 * - Shows either a success message or detailed feedback based on correctness
 * - Visualizes score and highlights errors
 * - Renders a progress bar and next/finish CTA
 *
 * @param props Component props
 * @returns React.ReactElement
 */
export default function AnalysisResultView({
  speechResult: result,
  progressValue,
  onNext,
  nextLabel = 'Next Prompt',
}: AnalysisResultViewProps) {
  // Determine if the user's pronunciation was correct
  const isCorrect = result.result.isCorrect;

  // Render either success or feedback view
  return (
    <>
      {isCorrect ? (
        // Success: perfect pronunciation
        <View testID="analysis-complete">
          <Text className="text-center font-heading text-3xl">Well Done!</Text>
          <Text className="mb-4 text-center font-medium text-lg">You pronounced that perfectly.</Text>
          {/* Score visualization */}
          <SemiCircleProgressBar score={result.result.overallScore} size={220} strokeWidth={14} />
          {/* Reference text */}
          <Text className="mb-4 text-center font-heading text-3xl">{`"${result.referenceText}"`}</Text>

          {/* Next/Finish button */}
          <CustomButton
            text={nextLabel}
            textClassName="mr-2 font-medium text-xl text-black"
            onPress={onNext}
            className="mb-6 mt-8"
            pressedBg="bg-tertiary-600"
            defaultBg="bg-tertiary-500"
            iconName="arrow.forward"
          />

          {/* Progress bar for prompt completion */}
          <Progress value={progressValue} size="sm" orientation="horizontal" testID="prompt-progress">
            <ProgressFilledTrack className="bg-[#512888]" />
          </Progress>
        </View>
      ) : (
        // Feedback: show issues and errors
        <View>
          <Text className="mb-4 text-center font-heading text-3xl">Your feedback:</Text>
          {/* Score visualization */}
          <SemiCircleProgressBar score={result.result.overallScore} size={200} strokeWidth={14} />

          {/* Highlighted reference text with errors */}
          <HighlightedText
            className="mb-4 mt-2 text-center font-heading text-3xl"
            text={result.referenceText}
            errors={result.errors}
            graphemeAlignment={result.graphemeAlignment}
            mode="target"
          />

          {/* List of potential issues */}
          <CustomCard title="Potential Issues">
            {result.result.potentialIssues.map((issue, index) => (
              <CustomCardText key={index} text={`\u2022 ${issue}`} />
            ))}
          </CustomCard>

          {/* Phoneme-level error details */}
          <PhonemeErrorsCard analysis={result} />
          {/* Next/Finish button */}
          <CustomButton
            text={nextLabel}
            textClassName="mr-2 font-medium text-xl text-black"
            onPress={onNext}
            className="mb-6 mt-8"
            pressedBg="bg-tertiary-600"
            defaultBg="bg-tertiary-500"
            iconName="arrow.forward"
          />

          {/* Progress bar for prompt completion */}
          <Progress value={progressValue} size="sm" orientation="horizontal" testID="prompt-progress">
            <ProgressFilledTrack className="bg-[#512888]" />
          </Progress>
        </View>
      )}
    </>
  );
}
