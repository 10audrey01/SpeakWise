// frontend/app/(tabs)/index.tsx
import AnalysisModal from '@/components/AnalysisModal';
import CategoryCard from '@/components/CategoryCard';
import { Center } from '@/components/ui/center';
import { GluestackUIProvider } from '@/components/ui/gluestack-ui-provider';
import { VStack } from '@/components/ui/vstack';
import { View, Text, Image, ScrollView, StyleSheet, ActivityIndicator } from 'react-native';
import { useState, useEffect } from 'react';
import usePrompts from '@/hooks/usePrompts';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';

import { useAuth } from '@/contexts/AuthContext';
import OnboardingTutorial from '@/components/OnboardingTutorial';
import { getHasSeenOnboarding, setHasSeenOnboarding } from '@/utils/OnboardingStorage';

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const { user, isLoading: authLoading } = useAuth();

  const [checkingOnboarding, setCheckingOnboarding] = useState(true);
  const [needsOnboarding, setNeedsOnboarding] = useState(false);

  const [modalVisible, setModalVisible] = useState(false);
  const [selectedCategoryPrompts, setSelectedCategoryPrompts] = useState<string[]>([]);

  const { promptData, error, loading } = usePrompts();

  useEffect(() => {
    const parent = (navigation as any)?.getParent?.();
    if (!parent) return;

    if (user && needsOnboarding) {
      parent.setOptions({ tabBarStyle: { display: 'none' } });
    } else {
      // restore default tabBarStyle (let parent navigator decide)
      parent.setOptions({ tabBarStyle: undefined });
    }
  }, [navigation, user, needsOnboarding]);

  // Onboarding gate (runs when auth stabilizes)
  useEffect(() => {
    let mounted = true;
    (async () => {
      if (authLoading) return;

      if (!user) {
        // Not logged in → skip onboarding here (handled by auth screens)
        if (mounted) {
          setNeedsOnboarding(false);
          setCheckingOnboarding(false);
        }
        return;
      }

      const seen = await getHasSeenOnboarding(user.uid);
      if (mounted) {
        setNeedsOnboarding(!seen);
        setCheckingOnboarding(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [user, authLoading]);

  // (Optional) prompt data logging
  useEffect(() => {
    if (promptData) console.log('Categories loaded:', promptData);
    if (error) console.error('Error loading categories:', error);
  }, [promptData, error]);

  const handleOpenModal = (prompts: string[]) => {
    setSelectedCategoryPrompts(prompts);
    setModalVisible(true);
  };

  const handleCloseModal = () => {
    setSelectedCategoryPrompts([]);
    setModalVisible(false);
  };

  // While auth/onboarding is resolving
  if (authLoading || checkingOnboarding) {
    return (
      <GluestackUIProvider>
        <View style={{ flex: 1, backgroundColor: 'white', alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator />
        </View>
      </GluestackUIProvider>
    );
  }

  // First-time tutorial for signed-in users
  if (user && needsOnboarding) {
    return (
      <GluestackUIProvider>
        <OnboardingTutorial
          onFinish={async () => {
            await setHasSeenOnboarding(user.uid);
            setNeedsOnboarding(false);
          }}
        />
      </GluestackUIProvider>
    );
  }

  // Normal Home content
  return (
    <GluestackUIProvider>
      <ScrollView className="flex-1 bg-white" contentContainerStyle={{ paddingBottom: 100 }} fadingEdgeLength={50}>
        {/* Decorative circles */}
        <View style={[styles.circlesContainer, { top: insets.top + 75, right: insets.right }]}>
          <View style={styles.circleOne} />
          <View style={styles.circleTwo} />
        </View>

        {/* Spacer to push content lower */}
        <View style={{ height: 120 }} />

        {/* Header */}
        <Center>
          <VStack space="sm" className="items-center">
            <Text className="text-center font-heading text-4xl">
              Speak and get{'\n'}feedback!
            </Text>
            <Text className="text-medium text-center font-heading text-xl text-gray-900">
              Choose a category to start practising
            </Text>
          </VStack>
        </Center>

        <Center className="p-6">
          <VStack space="lg" className="w-full max-w-[350px]">
            {/* Illustration */}
            <Center>
              <Image
                source={require('@/assets/images/undraw_feedback_ebmx.png')}
                style={{ width: 150, height: 150, resizeMode: 'contain' }}
              />
            </Center>

            {/* Categories */}
            {loading ? (
              <View className="mt-5 flex-1 items-center justify-center">
                <Text className="mb-3 text-sm text-gray-500">Loading prompt categories...</Text>
                <ActivityIndicator testID="activity-indicator" />
              </View>
            ) : (
              <VStack space="md" className="w-full">
                {promptData?.map((group) => (
                  <CategoryCard key={group.name} category={group} onPress={() => handleOpenModal(group.prompts)} />
                ))}
              </VStack>
            )}
          </VStack>
        </Center>
      </ScrollView>

      <AnalysisModal visible={modalVisible} onClose={handleCloseModal} prompts={selectedCategoryPrompts} />
    </GluestackUIProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: 'white' },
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
    backgroundColor: '#F74C7A',
    opacity: 0.7,
    position: 'absolute',
    top: -175,
    right: -105,
  },
  circleTwo: {
    width: 204,
    height: 192,
    borderRadius: 100,
    backgroundColor: '#F74C7A',
    opacity: 0.7,
    position: 'absolute',
    top: -243,
    right: -35,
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
  bottomButtons: { flexDirection: 'row', gap: 12 },
});
