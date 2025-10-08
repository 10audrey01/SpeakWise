import { View, Text } from 'react-native';
import { Button, ButtonText } from '@/components/ui/button';
import SemiCircleProgressBar from './SemiCircleProgressBar';
import { HighlightedText } from '@/components/HighlightedText';
import PhonemeErrorsCard from './PhonemeErrorsCard';
import { CustomCard, CustomCardText } from './CustomCard';
import { Progress, ProgressFilledTrack } from '@/components/ui/progress';
import { AnalysisCompletedResponse } from '@/types/AnalysisResultData';
import CustomButton from './CustomButton';

type AnalysisResultViewProps = {
  speechResult: AnalysisCompletedResponse;
  progressValue: number;
  onNext: () => void;
  nextLabel?: string;
};

export default function AnalysisResultView({
  speechResult: result,
  progressValue,
  onNext,
  nextLabel = 'Next Prompt',
}: AnalysisResultViewProps) {
  const isCorrect = result.result.isCorrect;

  return (
    <>
      {isCorrect ? (
        <View testID="analysis-complete">
          <Text className="text-center font-heading text-3xl">Well Done!</Text>
          <Text className="mb-4 text-center font-medium text-lg">You pronounced that perfectly.</Text>
          <SemiCircleProgressBar score={result.result.overallScore} size={220} strokeWidth={14} />
          <Text className="mb-4 text-center font-heading text-3xl">{`"${result.referenceText}"`}</Text>

          <CustomButton
            text={nextLabel}
            textClassName="mr-2 font-medium text-xl text-black"
            onPress={onNext}
            className="mb-6 mt-8"
            pressedBg="bg-tertiary-600"
            defaultBg="bg-tertiary-500"
            iconName="arrow.forward"
          />

          <Progress value={progressValue} size="sm" orientation="horizontal" testID="prompt-progress">
            <ProgressFilledTrack className="bg-[#512888]" />
          </Progress>
        </View>
      ) : (
        <View>
          <Text className="mb-4 text-center font-heading text-3xl">Your feedback:</Text>
          <SemiCircleProgressBar score={result.result.overallScore} size={200} strokeWidth={14} />

          <HighlightedText
            className="mb-4 mt-2 text-center font-heading text-3xl"
            text={result.referenceText}
            errors={result.errors}
            graphemeAlignment={result.graphemeAlignment}
            mode="target"
          />

          <CustomCard title="Potential Issues">
            {result.result.potentialIssues.map((issue, index) => (
              <CustomCardText key={index} text={`\u2022 ${issue}`} />
            ))}
          </CustomCard>

          <PhonemeErrorsCard analysis={result} />
          <CustomButton
            text={nextLabel}
            textClassName="mr-2 font-medium text-xl text-black"
            onPress={onNext}
            className="mb-6 mt-8"
            pressedBg="bg-tertiary-600"
            defaultBg="bg-tertiary-500"
            iconName="arrow.forward"
          />

          <Progress value={progressValue} size="sm" orientation="horizontal" testID="prompt-progress">
            <ProgressFilledTrack className="bg-[#512888]" />
          </Progress>
        </View>
      )}
    </>
  );
}
