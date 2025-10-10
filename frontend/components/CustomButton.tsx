/**
 * CustomButton renders a stylable pressable row.
 */
import { IconSymbol } from '@/components/ui/IconSymbol';
import { SFSymbol } from 'expo-symbols';
import React from 'react';
import { Pressable, Text, View } from 'react-native';

/**
 * Props for {@link CustomButton}.
 *
 * @property text Optional label text; alias to `title`. If both are provided, `text` takes precedence.
 * @property title Optional label text alias for `text`.
 * @property onPress Optional press handler.
 * @property pressedBg Tailwind class for background when pressed (e.g., 'bg-gray-100').
 * @property defaultBg Tailwind class for default background when not pressed.
 * @property textClassName Optional Tailwind classes for the label text.
 * @property iconName Optional SF Symbol name to render on the right.
 * @property className Optional Tailwind classes for the outer Pressable.
 */
type CustomButtonProps = {
  text?: string; // allow either "text" or "title"
  title?: string; // alias for text
  onPress?: () => void;
  pressedBg: string;
  defaultBg: string;
  textClassName?: string;
  iconName?: SFSymbol;
  iconSize?: number;
  className?: string;
  disabled?: boolean;
  testID?: string;
};

/**
 * Text color value from Tailwind class names.
 * Falls back to black when no known text color is present.
 */
function getTextColorFromClass(className: string) {
  if (className.includes('text-white')) return 'white';
  if (className.includes('text-gray-700')) return '#374151';
  return 'black'; // default fallback
}

/**
 * A pressable button with optional SF Symbol icon and dynamic pressed background.
 *
 * Behavior:
 * - Uses `text` or `title` for the visible label, with `text` taking precedence
 * - Applies `pressedBg` when pressed, otherwise `defaultBg`
 * - If `iconName` is provided, content is on left with icon on right
 *
 * @param props Component props
 * @returns React.ReactElement
 */
export default function CustomButton({
  text,
  title,
  onPress,
  pressedBg,
  defaultBg,
  textClassName = 'font-medium text-lg text-gray-700',
  iconName,
  iconSize = 28,
  className,
  disabled = false,
  testID,
}: CustomButtonProps) {
  const label = text ?? title ?? '';
  const color = getTextColorFromClass(textClassName);

  return (
    <Pressable
      android_ripple={{ color: '#e5e5e5' }}
      onPress={onPress}
      className={'w-full rounded-xl' + (className ? ` ${className}` : '')}
      style={{
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 5,
      }}
      disabled={disabled}
      testID={testID}
    >
      {({ pressed }) => (
        <View
          className={`flex-row items-center rounded-xl py-3 ${pressed ? pressedBg : defaultBg}`}
          style={{
            justifyContent: iconName ? 'flex-start' : 'center',
            paddingHorizontal: 16,
          }}
        >
          <Text className={textClassName} allowFontScaling={true} style={{ flex: 1 }}>
            {label}
          </Text>
          {iconName && <IconSymbol name={iconName} size={iconSize} color={color} style={{ marginLeft: 8 }} />}
        </View>
      )}
    </Pressable>
  );
}
