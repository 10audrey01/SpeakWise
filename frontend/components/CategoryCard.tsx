import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, PixelRatio } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { PromptGroup } from '@/types/promptData';

interface CategoryCardProps {
  category: PromptGroup;
  onPress: () => void;
}

const getAccessibleFontSize = (baseSize: number) => {
  return baseSize * PixelRatio.getFontScale();
};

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

        <View style={styles.arrowContainer}>
          <Ionicons name="chevron-forward" size={32} color="white" />
        </View>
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
  arrowContainer: {
    width: 56,
    minHeight: 56,
    borderRadius: 28,
    backgroundColor: '#F080A1',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
});
