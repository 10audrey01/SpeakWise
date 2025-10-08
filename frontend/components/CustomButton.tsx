// components/CustomButton.tsx
import { IconSymbol } from '@/components/ui/IconSymbol';
import { SFSymbol } from 'expo-symbols';
import React from 'react';
import { Pressable, Text, View } from 'react-native';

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

function getTextColorFromClass(className: string) {
  if (className.includes('text-white')) return 'white';
  if (className.includes('text-gray-700')) return '#374151';
  return 'black'; // default fallback
}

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
