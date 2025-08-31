import { Button, ButtonText } from '@/components/ui/button';
import { Center } from '@/components/ui/center';
import { VStack } from '@/components/ui/vstack';
import { GluestackUIProvider } from '@/components/ui/gluestack-ui-provider';
import { useState } from 'react';
import AnalysisModal from '@/components/AnalysisModal';
import useSpeechAnalysis from '@/hooks/useSpeechAnalysis';
import { AnalysisResultData } from '@/types/AnalysisResultData';
import { Asset } from 'expo-asset';

// MOCK REFERENCE TEXT AND AUDIO FILE
const REFERENCE_TEXT = 'She sells seashells by the seashore.';
const AUDIO_FILE = {
  uri: Asset.fromModule(require('@/assets/audio/mock-audio.wav')).uri,
  name: 'mock-audio.wav',
  type: 'audio/wav',
};

export default function HomeScreen() {
  const [modalVisible, setModalVisible] = useState(false);
  const { analyseSpeech, isLoading } = useSpeechAnalysis();
  const [showNext, setShowNext] = useState(false);
  const [speechResult, setSpeechResult] = useState<AnalysisResultData | null>(null);

  const handleAnalyseSpeech = async () => {
    console.log(AUDIO_FILE)
    setModalVisible(true);
    setShowNext(false);
    const result = await analyseSpeech(REFERENCE_TEXT, AUDIO_FILE);
    if (result) {
      console.log(result)
      setSpeechResult(result);
      setShowNext(true);
    } else {
      // Close modal if analysis failed
      setModalVisible(false);
      console.log("Analysis failed.");
    }
  };

  const handleCloseModal = () => {
    setModalVisible(false);
    setShowNext(false);
  };

  return (
    <GluestackUIProvider>
      <Center className="flex-1 bg-white p-6">
        <VStack space="md" className="w-full max-w-[300px] bg-white">
          <Button size="md" variant="solid" action="secondary" onPress={handleAnalyseSpeech}>
            <ButtonText className="text-white">Analyse Speech</ButtonText>
          </Button>
        </VStack>
      </Center>
      <AnalysisModal visible={modalVisible} loading={isLoading} showNext={showNext} speechResult={speechResult} onClose={handleCloseModal} />
    </GluestackUIProvider>
  );
}
