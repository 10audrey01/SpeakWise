/**
 * CustomCard components provide a titled card and text row
 */
import { View, Text } from 'react-native';

/**
 * Props for {@link CustomCard}.
 *
 * @property title Title displayed at the top of the card.
 * @property children content rendered inside the card.
 * @property style className string appended to the card.
 */
type CustomCardProps = {
  readonly title: string;
  readonly children: React.ReactNode;
  readonly style?: string;
};

/**
 * Props for {@link CustomCardText}.
 *
 * @property text The text content to render.
 * @property style className string for the text.
 * @property numberOfLines max number of lines to display.
 * @property adjustsFontSizeToFit If true, text shrinks to fit
 */
type CustomCardTextProps = {
  readonly text: string;
  readonly style?: string;
  readonly numberOfLines?: number;
  readonly adjustsFontSizeToFit?: boolean;
};

/**
 * A customisable card component with a title and content area.
 *
 * @param props Component props
 * @returns React.ReactElement
 */
const CustomCard = ({ title, children, style }: CustomCardProps) => {
  return (
    <View
      className={`flex-column mb-3 rounded-lg border border-outline-300 bg-white p-4 ${style ?? ''}`}
      style={{
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 3.84,
        elevation: 5,
      }}
      testID={`${title.toLowerCase().replace(/\s+/g, '-')}-card`}
    >
      <Text className="mb-1 font-medium text-lg tracking-wide text-typography-900">{title}</Text>
      {children}
    </View>
  );
};

/**
 * A customisable text component to use within a {@link CustomCard}.
 *
 * @param props Component props
 * @returns React.ReactElement
 */
const CustomCardText = ({ text, style, numberOfLines, adjustsFontSizeToFit }: CustomCardTextProps) => {
  return (
    <Text
      className={`mb-2 text-lg tracking-wide text-typography-700 ${style ?? ''}`}
      numberOfLines={numberOfLines}
      adjustsFontSizeToFit={adjustsFontSizeToFit}
    >
      {text}
    </Text>
  );
};
export { CustomCardText, CustomCard };
