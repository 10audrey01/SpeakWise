import { Button, ButtonText } from '@/components/ui/button';
import { Center } from '@/components/ui/center';
import { VStack } from '@/components/ui/vstack';
import { GluestackUIProvider } from '@/components/ui/gluestack-ui-provider';
import { useState, useRef } from 'react';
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
  const [sessionPaused, setSessionPaused] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const remainingTimeRef = useRef<number>(10000);
  const startTimeRef = useRef<number>(0);
  const [speechResult, setSpeechResult] = useState<AnalysisResultData | null>(null);

  const handleAnalyseSpeech = async () => {
    console.log(AUDIO_FILE)
    setModalVisible(true);
    setShowNext(false);
    setSessionPaused(false);
    remainingTimeRef.current = 10000;
    startTimeRef.current = Date.now();
    
    // Start timer while API call is happening
    timerRef.current = setTimeout(() => {
      setShowNext(true);
    }, 3000);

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
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setModalVisible(false);
    setShowNext(false);
    setSessionPaused(false);
  };

  const handleSessionPause = () => {
    if (timerRef.current && isLoading) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
      
      // Calculate remaining time
      const elapsed = Date.now() - startTimeRef.current;
      remainingTimeRef.current = Math.max(0, remainingTimeRef.current - elapsed);
      setSessionPaused(true);
    }
  };

  const handleSessionResume = () => {
    if (sessionPaused && isLoading && remainingTimeRef.current > 0) {
      startTimeRef.current = Date.now();
      timerRef.current = setTimeout(() => {
        setShowNext(true);
      }, remainingTimeRef.current);
      setSessionPaused(false);
    }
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
      <AnalysisModal 
        visible={modalVisible} 
        loading={isLoading} 
        showNext={showNext} 
        speechResult={speechResult}
        onClose={handleCloseModal}
        onSessionPause={handleSessionPause}
        onSessionResume={handleSessionResume}
      />
    </GluestackUIProvider>
  );
}
