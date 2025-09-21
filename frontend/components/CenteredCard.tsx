import { ReactNode } from 'react';
import { Center } from '@/components/ui/center';
import { VStack } from '@/components/ui/vstack';

/**
 * CenteredCard component displays a card with centered content using GlueStack's Center and VStack components.
 * @param param0 - The props for the component.
 * @returns The rendered component.
 */
export default function CenteredCard({ children, centerStyle }: { children: ReactNode, centerStyle?: string }) {
  return (
    <Center className={`justify-content align-items bg-white p-6 ${centerStyle}`}>
      <VStack space="md" className="w-full max-w-[350px] bg-white">
        {children}
      </VStack>
    </Center>
  );
}
