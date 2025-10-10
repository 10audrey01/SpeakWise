/**
 * CategoryCard renders a card for a prompt category, showing the
 * category name and example prompts.
 */
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { PromptGroup } from '@/types/promptData';
import ArrowButton from './ArrowButton';

/**
 * Props for {@link CategoryCard}.
 *
 * @property category The prompt category to display, including its name and prompts.
 * @property onPress Callback when the card is pressed.
 */
type CategoryCardProps = {
  category: PromptGroup;
  onPress: () => void;
};

/**
 * Touchable card displaying a category name and its example prompts.
 *
 * @param props Component props
 * @returns React.ReactElement
 */
export default function CategoryCard({ category, onPress }: CategoryCardProps) {
  const examplePrompts = category.prompts.slice(0, 2);

  return (
    <TouchableOpacity
      className="mx-2 my-2 rounded-2xl border border-gray-200 bg-white p-6"
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.85}
    >
      <View className="flex-row items-center justify-between">
        <View className="flex-1 pr-8">
          <Text className="mb-4 font-heading text-3xl" allowFontScaling={true}>
            {category.name}
          </Text>

          <View>
            <Text className="mb-2 font-medium text-xl" allowFontScaling={true}>
              Example prompts:
            </Text>
            <Text className="font-body text-lg text-gray-600" allowFontScaling={true}>
              {examplePrompts.map((prompt) => `"${prompt}"`).join(', ')}
            </Text>
          </View>
        </View>
        <ArrowButton onPress={onPress} />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 8,
  },
});
