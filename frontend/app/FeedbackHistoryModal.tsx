import CustomButton from '@/components/CustomButton';
import { Center } from '@/components/ui/center';
import { GluestackUIProvider } from '@/components/ui/gluestack-ui-provider';
import { VStack } from '@/components/ui/vstack';
import {
  View,
  Text,
  Image,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Modal,
  Pressable,
  SafeAreaView,
} from 'react-native';
import { useState, useEffect } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '@/contexts/AuthContext';
import { getFeedbackHistory } from '@/services/feedbackHistoryService';
import useFeedbackHistory from '@/hooks/useFeedbackHistory';
import { FeedbackResultEntry } from '@/types/feedbackHistoryData';
import { createConfirmationAlert } from '@/utils/ConfirmationAlertUtils';
import { IconSymbol } from '../components/ui/IconSymbol';
import { Platform } from 'react-native';
import { NavigationContainer, useNavigation } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList } from '@/navigation/RootStack';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useRouter } from 'expo-router';

export const options = {
  title: 'Feedback History', // <-- changes top bar title
  headerShown: true, // optional: show header
};

export default function FeedbackHistoryModal() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  return (
    <ScrollView className="flex-1 bg-white" contentContainerStyle={{ paddingBottom: 100 }} fadingEdgeLength={0}>
      {/* Decorative circles */}
      <View style={[styles.circlesContainer, { top: insets.top + 75, right: insets.right }]}>
        <View style={styles.circleOne} />
        <View style={styles.circleTwo} />
      </View>
      <View className="h-32" />

      {/* Headings */}
      <Center>
        <VStack space="lg" className="items-center">
          <Text className="text-4xl font-bold text-gray-800">Feedback History</Text>
        </VStack>
      </Center>
      <View style={{ padding: 40, paddingTop: insets.top + 20 }}>
        <Center>
          <VStack space="2xl" className="w-full items-center">
            <CustomButton
              text="Date and Score 1"
              onPress={() => router.push('/FeedbackOverview')}
              pressedBg="bg-gray-100"
              defaultBg="bg-white"
            />
          </VStack>
        </Center>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#222',
  },
  subtitle: {
    fontSize: 16,
    color: '#555',
    marginBottom: 24,
  },
  card: {
    backgroundColor: '#f9fafb',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 6,
  },
  cardText: {
    fontSize: 16,
    marginBottom: 4,
  },
  safeArea: {
    flex: 1,
    backgroundColor: 'white',
  },
  circlesContainer: {
    position: 'absolute',
    zIndex: -1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  circleOne: {
    width: 204,
    height: 192,
    borderRadius: 100,
    backgroundColor: '#F74C7AB2',
    position: 'absolute',
    top: -220,
    right: -140,
  },
  circleTwo: {
    width: 204,
    height: 192,
    borderRadius: 100,
    backgroundColor: '#F74C7AB2',
    position: 'absolute',
    top: -280,
    right: -45,
  },
  bottomBar: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 12,
    backgroundColor: 'white',
    paddingTop: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 6,
  },
  bottomButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  heading: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#222',
    marginBottom: 24,
  },
});
