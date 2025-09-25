import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, PixelRatio } from 'react-native';
import { Ionicons } from '@expo/vector-icons'; 
import { PromptGroup } from '@/types/promptData';

interface CategoryCardProps {
  category: PromptGroup;
  onPress: () => void;
}

// Helper function for accessible font sizing
const getAccessibleFontSize = (baseSize: number) => {
  return baseSize * PixelRatio.getFontScale();
};

export default function CategoryCard({ category, onPress }: CategoryCardProps) {
  const examplePrompts = category.prompts.slice(0, 2);

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.85}>
      <View style={styles.cardContent}>
        <View style={styles.textContent}>
          <Text style={styles.title} allowFontScaling={true}>{category.name}</Text>

          <View style={styles.exampleSection}>
            <Text style={styles.exampleLabel} allowFontScaling={true}>Example prompts:</Text>
            <Text style={styles.exampleText} allowFontScaling={true}>
              {examplePrompts.map(prompt => `"${prompt}"`).join(', ')}
            </Text>
          </View>
        </View>

        <View style={styles.arrowContainer}>
          {/* Replace text arrow with a vector icon */}
          <Ionicons name="chevron-forward" size={32} color="white" />
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 24,
    marginVertical: 10,
    marginHorizontal: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 8,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  textContent: {
    flex: 1,
    paddingRight: 20,
  },
  title: {
    fontSize: getAccessibleFontSize(28),
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 16,
    letterSpacing: -0.5,
    // Removed fixed lineHeight to allow natural scaling
  },
  exampleSection: {
    marginTop: 4,
  },
  exampleLabel: {
    fontSize: getAccessibleFontSize(18),
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 12,
    letterSpacing: -0.2,
  },
  exampleText: {
    fontSize: getAccessibleFontSize(16),
    color: '#4B5563',
    // Removed fixed lineHeight to allow natural scaling
    fontWeight: '400',
  },
  arrowContainer: {
    width: 56,
    minHeight: 56, // Changed to minHeight for accessibility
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
