import { Button, ButtonText } from '@/components/ui/button';
import { Center } from '@/components/ui/center';
import { VStack } from '@/components/ui/vstack';
import { GluestackUIProvider } from '@/components/ui/gluestack-ui-provider';
import { useState, useRef } from 'react';
import AnalysisModal from '@/components/AnalysisModal';

export default function HomeScreen() {
  const [modalVisible, setModalVisible] = useState(false);

  const handleOpenModal = () => {
    setModalVisible(true);
  };
  const handleCloseModal = () => {
    setModalVisible(false);
  };

  return (
    <GluestackUIProvider>
      <Center className="flex-1 bg-white p-6">
        <VStack space="md" className="w-full max-w-[300px] bg-white">
          <Button size="md" variant="solid" action="secondary" onPress={handleOpenModal}>
            <ButtonText className="text-white">Open Modal</ButtonText>
          </Button>
        </VStack>
      </Center>
      <AnalysisModal visible={modalVisible} onClose={handleCloseModal} />
    </GluestackUIProvider>
  );
}
