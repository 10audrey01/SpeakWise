// RN Animated warnings off
jest.mock('react-native/Libraries/Animated/NativeAnimatedHelper', () => ({}), { virtual: true });
jest.mock('react-native/Libraries/Animated/NativeAnimatedHelper.js', () => ({}), { virtual: true });

// Gluestack creators
jest.mock('@gluestack-ui/core/alert/creator', () => ({
  createAlert: () => ({
    Root: 'AlertRoot',
    Icon: 'AlertIcon',
    Indicator: 'AlertIndicator',
    Text: 'AlertText',
  }),
}), { virtual: true });

jest.mock('@gluestack-ui/core/icon/creator', () => ({
  PrimitiveIcon: 'PrimitiveIcon',
  UIIcon: 'UIIcon',
}), { virtual: true });

jest.mock('@gluestack-ui/utils/nativewind-utils', () => {
  const tva = () => ((/* args */) => '');
  return {
    tva,
    withStyleContext: (Comp: any) => Comp,
    useStyleContext: () => ({ variant: 'solid', action: 'secondary' }),
  };
}, { virtual: true });

// Expo assets / icons / fonts
jest.mock('expo-asset', () => ({
  Asset: { fromModule: () => ({ uri: 'file:///mock.wav' }) },
}));
jest.mock('@expo/vector-icons/FontAwesome', () => 'FontAwesome', { virtual: true });
jest.mock('expo-font', () => ({ loadAsync: jest.fn() }), { virtual: true });

// TTS no-op
jest.mock('expo-speech', () => ({
  speak: jest.fn(),
  stop: jest.fn(),
}));

// Safe area
jest.mock('react-native-safe-area-context', () => {
  const actual = jest.requireActual('react-native-safe-area-context');
  const { View } = jest.requireActual('react-native');
  return {
    ...actual,
    useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
    SafeAreaView: View,
  };
});

import AnalysisModal from '@/components/AnalysisModal';
import { Button, ButtonText } from '@/components/ui/button';
import { Center } from '@/components/ui/center';
import { GluestackUIProvider } from '@/components/ui/gluestack-ui-provider';
import { VStack } from '@/components/ui/vstack';
import { useState } from 'react';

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
