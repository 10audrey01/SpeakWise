// components/CustomButton.tsx
import { IconSymbol } from '@/components/ui/IconSymbol';
import { SFSymbol } from 'expo-symbols';
import React from 'react';
import { Pressable, Text, View } from 'react-native';

type CustomButtonProps = {
  text: string;
  onPress?: () => void;
  pressedBg: string;
  defaultBg: string;
  textClassName?: string;
  iconName?: SFSymbol; // just pass the name of the icon
};

function getTextColorFromClass(className: string) {
  if (className.includes('text-white')) return 'white';
  if (className.includes('text-gray-700')) return '#374151';
  return 'black'; // default fallback
}

export default function CustomButton({
  text,
  onPress,
  pressedBg,
  defaultBg,
  textClassName = 'font-medium text-lg text-gray-700',
  iconName,
}: CustomButtonProps) {
  const color = getTextColorFromClass(textClassName);

  return (
    <Pressable
      android_ripple={{ color: '#e5e5e5' }}
      onPress={onPress}
      className="w-full rounded-xl"
      style={{
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 5,
      }}
    >
      {({ pressed }) => (
        <View
          className={`flex-row items-center rounded-xl py-3 ${pressed ? pressedBg : defaultBg}`}
          style={{
            justifyContent: iconName ? 'flex-start' : 'center',
            paddingHorizontal: 16,
          }}
        >
          <Text className={textClassName} allowFontScaling={true} style={{ flex: 1 }}>{text}</Text>
          {iconName && <IconSymbol name={iconName} size={28} color={color} style={{ marginLeft: 8 }} />}
        </View>
      )}
    </Pressable>
  );
}
