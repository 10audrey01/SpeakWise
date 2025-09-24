import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { PromptGroup } from '@/types/promptData';

interface CategoryCardProps {
  category: PromptGroup;
  onPress: () => void;
}

export default function CategoryCard({ category, onPress }: CategoryCardProps) {
  const examplePrompts = category.prompts.slice(0, 2);
  
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.85}>
      <View style={styles.cardContent}>
        <View style={styles.textContent}>
          <Text style={styles.title}>{category.name}</Text>

          <View style={styles.exampleSection}>
            <Text style={styles.exampleLabel}>Example prompts:</Text>
            <Text style={styles.exampleText}>
              {examplePrompts.map(prompt => `"${prompt}"`).join(', ')}
            </Text>
          </View>
        </View>
        
        <View style={styles.arrowContainer}>
          <Text style={styles.arrow}>→</Text>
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
    fontSize: 28,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 16,
    letterSpacing: -0.5,
    lineHeight: 34,
  },
  description: {
    fontSize: 16,
    color: '#4B5563',
    lineHeight: 24,
    marginBottom: 20,
    fontWeight: '400',
  },
  exampleSection: {
    marginTop: 4,
  },
  exampleLabel: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 12,
    letterSpacing: -0.2,
  },
  exampleText: {
    fontSize: 16,
    color: '#4B5563',
    fontStyle: 'normal',
    lineHeight: 24,
    fontWeight: '400',
  },
  arrowContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#F080A1',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
    // Add a subtle border for extra definition
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  arrow: {
    fontSize: Platform.OS === 'ios' ? 36 : 40, // Slightly smaller on iOS for consistency
    color: 'white',
    fontWeight: '900',
    marginLeft: Platform.OS === 'ios' ? 2 : 1, // iOS needs more horizontal adjustment
    marginTop: Platform.OS === 'ios' ? -6 : -9, // Different vertical centering per platform
  },
});