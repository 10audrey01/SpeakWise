import {
  Accordion,
  AccordionItem,
  AccordionHeader,
  AccordionTrigger,
  AccordionTitleText,
} from '@/components/ui/accordion';
import { ReactNode } from 'react';
import { View } from 'react-native';

type AccordionProps = {
  title: string;
  children: ReactNode;
  size?: 'sm' | 'md' | 'lg';
  style?: string;
};

export default function CustomAccordion({ title, children, size, style }: AccordionProps) {
  return (
    <Accordion
      size={size || 'md'}
      variant="filled"
      type="single"
      isCollapsible={true}
      isDisabled={false}
      className={`w-[100%] overflow-hidden rounded-lg border border-outline-300 ${style}`}
    >
      <AccordionItem value={title} testID={`${title.toLowerCase().replace(/\s+/g, '-')}-accordion`}>
        <AccordionHeader>
          <AccordionTrigger>
            {({ isExpanded }: { isExpanded: boolean }) => {
              return (
                <>
                  <AccordionTitleText className="font-medium text-[17px]">{title}</AccordionTitleText>
                </>
              );
            }}
          </AccordionTrigger>
        </AccordionHeader>
        <View className="px-4 pb-3 pt-1">{children}</View>
      </AccordionItem>
    </Accordion>
  );
}
