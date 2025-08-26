import { Button, ButtonText } from '@/components/ui/button';
import { Center } from '@/components/ui/center';
import { VStack } from '@/components/ui/vstack';
import { GluestackUIProvider } from '@/components/ui/gluestack-ui-provider';
import { useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AnalysisModal from '@/components/AnalysisModal';

export default function HomeScreen() {
  const [modalVisible, setModalVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showNext, setShowNext] = useState(false);

  const handleAnalyseSpeech = () => {
    setModalVisible(true);
    setLoading(true);
    setShowNext(false);
    setTimeout(() => {
      setLoading(false);
      setShowNext(true);
    }, 3000);
  };

  const handleCloseModal = () => {
    setModalVisible(false);
    setLoading(false);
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
      <AnalysisModal visible={modalVisible} loading={loading} showNext={showNext} onClose={handleCloseModal} />
    </GluestackUIProvider>
  );
}
