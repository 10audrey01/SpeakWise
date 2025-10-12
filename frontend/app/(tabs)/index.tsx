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
import { View, Text, Image, ScrollView, ActivityIndicator, Modal } from 'react-native';
import { useState, useEffect } from 'react';
import usePrompts from '@/hooks/usePrompts';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuth } from '@/contexts/AuthContext';
import OnboardingTutorial from '@/components/OnboardingTutorial';
import { getHasSeenOnboarding, setHasSeenOnboarding } from '@/utils/OnboardingStorage';
import BackgroundCircles from '@/components/BackgroundCircles';

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { user, isLoading: authLoading } = useAuth();

  // Onboarding state
  const [checkingOnboarding, setCheckingOnboarding] = useState(true);
  const [needsOnboarding, setNeedsOnboarding] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedCategoryPrompts, setSelectedCategoryPrompts] = useState<string[]>([]);

  // Fetch categories/prompts from backend via custom hook
  const { promptData, loading } = usePrompts();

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
          <ActivityIndicator size={48} color="gray" className="mt-4" testID="loading-indicator" />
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
        {/* Decorative circles */}
        <BackgroundCircles
          style={{ top: insets.top + 75, right: insets.right }}
          circleOnePosition={{ top: -175, right: -105 }}
          circleTwoPosition={{ top: -243, right: -35 }}
        />

        {/* Push content below safe area */}
        <View style={{ height: 120 }} />

        {/* Main heading and call-to-action */}
        <Center>
          <VStack space="sm" className="items-center">
            <Text className="text-center font-heading text-4xl">Speak and get{'\n'}feedback!</Text>
            <Text className="text-medium px-4 text-center font-heading text-xl text-gray-900">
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
                <Text className="text-center font-heading text-xl">Loading prompt categories...</Text>
                <ActivityIndicator size={48} color="gray" className="mt-4" testID="activity-indicator" />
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
