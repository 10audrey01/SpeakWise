import { ScrollView, StyleSheet } from 'react-native';
import { Button, ButtonText } from '@/components/ui/button';

import { Center } from '@/components/ui/center';
import { Heading } from '@/components/ui/heading';
import { VStack } from '@/components/ui/vstack';
import { GluestackUIProvider } from '@/components/ui/gluestack-ui-provider';

export default function HomeScreen() {
  return (
    <GluestackUIProvider>
      <Center className="flex-1 bg-background-0 p-6">
        <VStack space="md" className="w-full max-w-[300px]">
          <Heading size="lg">Press this button</Heading>
          <Button size="md" variant="solid" action="secondary" onPress={() => {}}>
            <ButtonText className="text-white">Analyse Speech</ButtonText>
          </Button>
        </VStack>
      </Center>
    </GluestackUIProvider>
  );
}
