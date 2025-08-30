import { Button, ButtonText } from '@/components/ui/button';
import { Center } from '@/components/ui/center';
import { VStack } from '@/components/ui/vstack';
import { GluestackUIProvider } from '@/components/ui/gluestack-ui-provider';
import { useState, useRef } from 'react';
import AnalysisModal from '@/components/AnalysisModal';

export default function HomeScreen() {
  const [modalVisible, setModalVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showNext, setShowNext] = useState(false);
  const [sessionPaused, setSessionPaused] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const remainingTimeRef = useRef<number>(3000);
  const startTimeRef = useRef<number>(0);

  const handleAnalyseSpeech = () => {
    setModalVisible(true);
    setLoading(true);
    setShowNext(false);
    setSessionPaused(false);
    remainingTimeRef.current = 3000;
    startTimeRef.current = Date.now();
    
    timerRef.current = setTimeout(() => {
      setLoading(false);
      setShowNext(true);
    }, 3000);
  };

  const handleCloseModal = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setModalVisible(false);
    setLoading(false);
    setShowNext(false);
    setSessionPaused(false);
  };

  const handleSessionPause = () => {
    if (timerRef.current && loading) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
      
      // Calculate remaining time
      const elapsed = Date.now() - startTimeRef.current;
      remainingTimeRef.current = Math.max(0, remainingTimeRef.current - elapsed);
      setSessionPaused(true);
    }
  };

  const handleSessionResume = () => {
    if (sessionPaused && loading && remainingTimeRef.current > 0) {
      startTimeRef.current = Date.now();
      timerRef.current = setTimeout(() => {
        setLoading(false);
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
        loading={loading} 
        showNext={showNext} 
        onClose={handleCloseModal}
        onSessionPause={handleSessionPause}
        onSessionResume={handleSessionResume}
      />
    </GluestackUIProvider>
  );
}
