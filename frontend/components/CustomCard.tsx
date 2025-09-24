import { View, Text } from 'react-native';

type CustomCardProps = {
  title: string;
  children: React.ReactNode;
  style?: string;
};

type CustomCardTextProps = {
  text: string;
  style?: string;
  numberOfLines?: number;
  adjustsFontSizeToFit?: boolean;
};

/**
 * A customizable card component with a title and content area.
 * 
 * @param param0 Component props
 * @returns 
 */
const CustomCard = ({ title, children, style }: CustomCardProps) => {
  return (
    <View
      className={`flex-column rounded-lg border border-outline-300 bg-white p-4 mb-3 ${style}`}
      style={{
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 3.84,
        elevation: 5,
      }}
      testID={`${title.toLowerCase().replace(/\s+/g, '-')}-card`}
    >
      <Text className="mb-1 font-medium text-[18px] tracking-wide text-typography-900">{title}</Text>
      {children}
    </View>
  );
};

/**
 * A customizable text component for use within a CustomCard.
 * @param param0 Component props
 * @returns 
 */
const CustomCardText = ({ text, style, numberOfLines, adjustsFontSizeToFit }: CustomCardTextProps) => {
  return (
    <Text
      className={`mb-2 text-[18px] tracking-wide text-typography-700 ${style}`}
      numberOfLines={numberOfLines}
      adjustsFontSizeToFit={adjustsFontSizeToFit}
    >
      {text}
    </Text>
  );
};
export { CustomCardText, CustomCard };
