import { Modal } from 'react-native';
import { Button, ButtonText } from '@/components/ui/button';
import { Center } from '@/components/ui/center';
import { Heading } from '@/components/ui/heading';
import { VStack } from '@/components/ui/vstack';
import { GluestackUIProvider } from '@/components/ui/gluestack-ui-provider';
import { useState } from 'react';

export default function HomeScreen() {
  const [modalVisible, setModalVisible] = useState(false);

  return (
    <GluestackUIProvider>
      <Center className="flex-1 bg-white p-6">
        <VStack space="md" className="w-full max-w-[300px] bg-white">
          <Button size="md" variant="solid" action="secondary" onPress={() => setModalVisible(true)}>
            <ButtonText className="text-white">Analyse Speech</ButtonText>
          </Button>
        </VStack>

        <Modal
          animationType="slide"
          presentationStyle="fullScreen" // for ios
          visible={modalVisible}
          onRequestClose={() => setModalVisible(false)}
          statusBarTranslucent={true} // for android
        >
          <Center className="flex-1 bg-white p-6">
            <VStack space="md" className="w-full p-6">
              <Heading size="lg">Analyzing Speech...</Heading>
              <Button onPress={() => setModalVisible(false)}>
                <ButtonText>Close</ButtonText>
              </Button>
            </VStack>
          </Center>
        </Modal>
      </Center>
    </GluestackUIProvider>
  );
}
