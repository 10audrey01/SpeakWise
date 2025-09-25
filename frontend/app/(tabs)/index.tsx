import AnalysisModal from '@/components/AnalysisModal';
import { Center } from '@/components/ui/center';
import { GluestackUIProvider } from '@/components/ui/gluestack-ui-provider';
import { VStack } from '@/components/ui/vstack';
import { Button, ButtonText } from '@/components/ui/button';
import { View, Text, Image, ScrollView, StyleSheet, ActivityIndicator } from 'react-native';
import { useState, useEffect } from 'react';
import usePrompts from '@/hooks/usePrompts';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedCategoryPrompts, setSelectedCategoryPrompts] = useState<string[]>([]);
  const { promptData, error, loading } = usePrompts();

  useEffect(() => {
    if (promptData) {
      console.log('Categories loaded:', promptData);
    }
    if (error) {
      console.error('Error loading categories:', error);
    }
  }, [promptData, error]);

  const handleOpenModal = (prompts: string[]) => {
    setSelectedCategoryPrompts(prompts);
    setModalVisible(true);
  };

  const handleCloseModal = () => {
    setSelectedCategoryPrompts([]);
    setModalVisible(false);
  };

  return (
    <GluestackUIProvider>
      <ScrollView className="flex-1 bg-white" contentContainerStyle={{ paddingBottom: 100 }}>
        {/* Decorative circles */}
        <View style={[styles.circlesContainer, { top: insets.top + 75, right: insets.right }]}>
          <View style={styles.circleOne} />
          <View style={styles.circleTwo} />
        </View>
        {/* Spacer to push content lower */}
        <View style={{ height: 120 }} />
        {/* Header moved below circles */}
        <Center>
          <VStack space="sm" className="items-center">
            <Text className="text-center font-heading text-4xl">
              Speak and get
              {'\n'}
              feedback!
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
            {/* Categories as Buttons */}
            {loading ? (
              <View className="mt-5 flex-1 items-center justify-center">
                <Text className="mb-3 text-sm text-gray-500">Loading prompt categories...</Text>
                <ActivityIndicator testID='activity-indicator'/>
              </View>
            ) : (
              <VStack space="xl" className="w-full">
                {promptData?.map((group, index) => (
                  <Button
                    key={index}
                    size="2xl"
                    variant="solid"
                    action="secondary"
                    className="flex-row items-center justify-start rounded-xl bg-white p-4"
                    style={{
                      shadowColor: '#000',
                      shadowOffset: { width: 0, height: 6 },
                      shadowOpacity: 0.15,
                      shadowRadius: 8,
                      elevation: 8, // for Android
                    }}
                    onPress={() => handleOpenModal(group.prompts)}
                  >
                    <View className="mr-3 h-10 w-10 items-center justify-center rounded-full border-2 border-pink-400">
                      <Text className="text-lg font-bold text-pink-500">{group.name.charAt(0)}</Text>
                    </View>
                    <ButtonText className="font-semibold text-gray-900">{group.name}</ButtonText>
                  </Button>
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
  safeArea: {
    flex: 1,
    backgroundColor: 'white',
  },
  circlesContainer: {
    position: 'absolute',
    zIndex: 2,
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
  bottomButtons: {
    flexDirection: 'row',
    gap: 12,
  },
});
