import {
  Accordion,
  AccordionItem,
  AccordionHeader,
  AccordionTrigger,
  AccordionTitleText,
  AccordionIcon,
  AccordionContent,
} from '@/components/ui/accordion';
import { ChevronUpIcon, ChevronDownIcon } from '@/components/ui/icon';
import { ReactNode } from 'react';

type AccordionProps = {
  title: string;
  children: ReactNode;
  size?: 'sm' | 'md' | 'lg';
  style?: string;
};


export default function CustomAccordion({ title, children, size, style }: AccordionProps) {
  return (
    <Accordion
      size={size || "md"}
      variant="filled"
      type="single"
      isCollapsible={true}
      isDisabled={false}
      className={`border border-outline-300 w-[100%] overflow-hidden rounded-lg ${style}`}
    >
      <AccordionItem value={title} testID={`${title.toLowerCase().replace(/\s+/g, "-")}-accordion`}>
        <AccordionHeader>
          <AccordionTrigger>
            {({ isExpanded }: { isExpanded: boolean }) => {
              return (
                <>
                  <AccordionTitleText className='text-[17px] font-medium'>{title}</AccordionTitleText>
                  {isExpanded ? (
                    <AccordionIcon as={ChevronUpIcon} className="ml-3" />
                  ) : (
                    <AccordionIcon as={ChevronDownIcon} className="ml-3" />
                  )}
                </>
              );
            }}
          </AccordionTrigger>
        </AccordionHeader>
        <AccordionContent>
          {children}
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
