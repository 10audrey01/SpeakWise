import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { Svg, Polygon } from 'react-native-svg';
import { moderateScale } from 'react-native-size-matters';

interface ChatBubbleProps {
  children: React.ReactNode;
  bubbleColour?: string;
  textStyle?: string;
  style?: ViewStyle;
  maxWidth?: number;
}

/**
 * A chat bubble component that displays a message with a tail at the bottom center.
 * @param param0 - The props for the chat bubble component.

 * @returns a JSX element representing the chat bubble.
 */
export default function ChatBubble({ children, bubbleColour = '#FFCC0166', style, maxWidth }: ChatBubbleProps) {
  // Combine default and custom styles
  const bubbleStyle = [
    styles.bubble,
    {
      backgroundColor: bubbleColour,
      // Moderate scale helps make the UI responsive across different screen sizes
      maxWidth: moderateScale(maxWidth || 300, 2),
    },
    style,
  ];

  return (
    <View className="my-2 flex flex-col items-center">
      {/* Bubble */}
      <View testID="chat-bubble-container" className="items-center justify-center rounded-2xl" style={bubbleStyle}>
        {typeof children === 'string' ? <Text className="text-body text-center text-black">{children}</Text> : children}
      </View>
      {/* Bubble Tail */}
      <View className="items-center">
        <Svg height="25" width="25">
          <Polygon points="0,0 25,0 12.5,15" fill={bubbleColour ? bubbleColour : '#1084ff'} />
        </Svg>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bubble: {
    padding: moderateScale(20, 2),
  },
});
