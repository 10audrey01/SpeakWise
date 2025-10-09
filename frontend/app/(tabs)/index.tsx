/**
 * HomeScreen
 *
 * Entry point for the app where users choose practice categories and start recordings.
 * - Handles first-time onboarding (per-user)
 * - Loads categories (prompts) from backend
 * - Shows AnalysisModal when a category is selected
 *
 * Comments are placed near important logic (onboarding, data fetching, modal flow).
 */
import AnalysisModal from '@/components/AnalysisModal';
import CategoryCard from '@/components/CategoryCard';
import { Center } from '@/components/ui/center';
import { GluestackUIProvider } from '@/components/ui/gluestack-ui-provider';
import { VStack } from '@/components/ui/vstack';
import { View, Text, Image, ScrollView, StyleSheet, ActivityIndicator, Modal } from 'react-native';
import { useState, useEffect } from 'react';
import usePrompts from '@/hooks/usePrompts';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuth } from '@/contexts/AuthContext';
import OnboardingTutorial from '@/components/OnboardingTutorial';
import { getHasSeenOnboarding, setHasSeenOnboarding } from '@/utils/OnboardingStorage';

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { user, isLoading: authLoading } = useAuth();

  // Onboarding state
  const [checkingOnboarding, setCheckingOnboarding] = useState(true);
  const [needsOnboarding, setNeedsOnboarding] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedCategoryPrompts, setSelectedCategoryPrompts] = useState<string[]>([]);

  // Fetch categories/prompts from backend via custom hook
  const { promptData, error, loading } = usePrompts();

  // Check whether this authenticated user has already seen onboarding
  useEffect(() => {
    let mounted = true;
    (async () => {
      if (authLoading) return; 

      // Unauthenticated users don't need per-user onboarding
      if (!user) {
        if (mounted) {
          setNeedsOnboarding(false);
          setCheckingOnboarding(false);
        }
        return;
      }

      // Read persisted flag to decide whether to show tutorial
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

  // Lightweight logging to help during development — remove or lower to debug level in production
  useEffect(() => {
    if (promptData) console.log('Categories loaded:', promptData);
    if (error) console.error('Error loading categories:', error);
  }, [promptData, error]);

  // Open modal with chosen category prompts
  const handleOpenModal = (prompts: string[]) => {
    setSelectedCategoryPrompts(prompts);
    setModalVisible(true);
  };

  // Reset modal state when closed
  const handleCloseModal = () => {
    setSelectedCategoryPrompts([]);
    setModalVisible(false);
  };

  // Show spinner while checking onboarding/auth state or loading prompts
  if (authLoading || checkingOnboarding) {
    return (
      <GluestackUIProvider>
        <View style={{ flex: 1, backgroundColor: 'white', alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator />
        </View>
      </GluestackUIProvider>
    );
  }

  return (
    <GluestackUIProvider>
      {/* Per-user onboarding modal — appears only for authenticated users who haven't seen it */}
      <Modal
        visible={Boolean(user && needsOnboarding)}
        presentationStyle="fullScreen"
        animationType="slide"
        onRequestClose={() => {}} 
      >
        <OnboardingTutorial
          onFinish={async () => {
            // Persist that this user has completed onboarding
            if (user) {
              await setHasSeenOnboarding(user.uid);
            }
            setNeedsOnboarding(false);
          }}
        />
      </Modal>

      {/* Main home scroll area */}
      <ScrollView className="flex-1 bg-white" contentContainerStyle={{ paddingBottom: 100 }} fadingEdgeLength={50}>
        {/* Decorative background */}
        <View style={[styles.circlesContainer, { top: insets.top + 75, right: insets.right }]}>
          <View style={styles.circleOne} />
          <View style={styles.circleTwo} />
        </View>

        {/* Push content below safe area */}
        <View style={{ height: 120 }} />

        {/* Main heading and call-to-action */}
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

        {/* Category list and prompt loading */}
        <Center className="p-6">
          <VStack space="lg" className="w-full max-w-[350px]">
            {/* Illustration */}
            <Center>
              <Image
                source={require('@/assets/images/undraw_feedback_ebmx.png')}
                style={{ width: 150, height: 150, resizeMode: 'contain' }}
              />
            </Center>

            {/* Category area: show spinner while loading, otherwise render cards */}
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

      {/* Modal for recording and analysis */}
      <AnalysisModal visible={modalVisible} onClose={handleCloseModal} prompts={selectedCategoryPrompts} />
    </GluestackUIProvider>
  );
}

// Styling 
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
