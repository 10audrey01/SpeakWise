import AnalysisModal from '@/components/AnalysisModal';
import { Button, ButtonText } from '@/components/ui/button';
import { Center } from '@/components/ui/center';
import { GluestackUIProvider } from '@/components/ui/gluestack-ui-provider';
import { VStack } from '@/components/ui/vstack';
import { useState, useEffect } from 'react';
import usePrompts from '@/hooks/usePrompts';

export default function HomeScreen() {
  const [modalVisible, setModalVisible] = useState(false);
  const { promptData, error } = usePrompts();

  // Fetch prompts on mount
  useEffect(() => {
    if (promptData) {
      console.log('Prompt data loaded:', promptData);
    }
    if (error) {
      console.error('Error loading prompts:', error);
    }
  }, [promptData, error]);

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
