import { Modal, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, ButtonText } from '@/components/ui/button';
import { Center } from '@/components/ui/center';
import { VStack } from '@/components/ui/vstack';
import { GluestackUIProvider } from '@/components/ui/gluestack-ui-provider';
import { useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function HomeScreen() {
  const [modalVisible, setModalVisible] = useState(false);
  const insets = useSafeAreaInsets();

  return (
    <GluestackUIProvider>
      <Center className="flex-1 bg-white p-6">
        <VStack space="md" className="w-full max-w-[300px] bg-white">
          <Button size="md" variant="solid" action="secondary" onPress={() => setModalVisible(true)}>
            <ButtonText className="text-white">Analyse Speech</ButtonText>
          </Button>
        </VStack>
      </Center>
      <Modal
        animationType="slide"
        presentationStyle="fullScreen" // for ios
        statusBarTranslucent={true} // for android
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <SafeAreaView style={{ flex: 1, backgroundColor: 'white' }}>
          {/* Overlapping purple circles */}
          <View
            style={{
              position: 'absolute',
              top: insets.top + 75,
              right: insets.right,
              zIndex: 2,
              flexDirection: 'row',
              alignItems: 'center',
            }}
          >
            <View
              style={{
                width: 204,
                height: 192,
                borderRadius: 100,
                backgroundColor: '#512888B3', // 70% opacity
                position: 'absolute',
                top: -110,
                right: -100,
              }}
            />
            <View
              style={{
                width: 204,
                height: 192,
                borderRadius: 100,
                backgroundColor: '#512888B3', // 70% opacity
                position: 'absolute',
                top: -215,
                right: -35,
              }}
            />
          </View>
          <Button
            onPress={() => setModalVisible(false)}
            style={{
              position: 'absolute',
              top: insets.top,
              left: insets.left,
              zIndex: 1,
              backgroundColor: 'transparent',
            }}
          >
            <ButtonText style={{ fontSize: 70, lineHeight: 40, color: 'black' }}>×</ButtonText>
          </Button>
          <Center className="flex-1 p-6">
            <VStack space="md" className="w-full p-6">
              <Text className="text-center font-heading text-3xl">Analysing your speech...</Text>
            </VStack>
          </Center>
        </SafeAreaView>
      </Modal>
    </GluestackUIProvider>
  );
}
