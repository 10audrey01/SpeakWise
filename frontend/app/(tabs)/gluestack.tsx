import { Button, ButtonText } from '@/components/ui/button';
import { Center } from '@/components/ui/center';
import { GluestackUIProvider } from '@/components/ui/gluestack-ui-provider';
import { Heading } from '@/components/ui/heading';
import { VStack } from '@/components/ui/vstack';
import { useState } from 'react';

// EXAMPLE CODE: This is a simple Gluestack UI component that demonstrates the use of a button and NativeWind styling.
export default function GluestackTab() {
  const [count, setCount] = useState(0);
  return (
    <GluestackUIProvider>
      <Center className="flex-1 bg-background-0 p-6">
        <VStack space="md" className="w-full max-w-[300px]">
          <Heading size="lg">Welcome to gluestack-ui</Heading>
          <Button
            size="md"
            variant="solid"
            action="primary"
            className="bg-primary-500"
            onPress={() => setCount(count + 1)}
          >
            <ButtonText>Click me: {count}</ButtonText>
          </Button>
        </VStack>
      </Center>
    </GluestackUIProvider>
  );
}
