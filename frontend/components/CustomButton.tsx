// components/CustomButton.tsx
import React from 'react';
import { Pressable, Text, View } from 'react-native';

type CustomButtonProps = {
  text: string;
  onPress?: () => void;
  pressedBg: string;
  defaultBg: string;
  textClassName?: string;
};

export default function CustomButton({
  text,
  onPress,
  pressedBg,
  defaultBg,
  textClassName = 'font-medium text-lg text-gray-700',
}: CustomButtonProps) {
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
        elevation: 5, // Android
      }} // optional shadow
    >
      {({ pressed }) => (
        <View className={`flex-row items-center justify-center rounded-xl py-3 ${pressed ? pressedBg : defaultBg}`}>
          <Text className={textClassName}>{text}</Text>
        </View>
      )}
    </Pressable>
  );
}
