import { Modal, View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, ButtonText } from '@/components/ui/button';
import { Center } from '@/components/ui/center';
import { VStack } from '@/components/ui/vstack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ActivityIndicator } from 'react-native';

type AnalysisModalProps = {
  visible: boolean;
  loading: boolean;
  showNext: boolean;
  onClose: () => void;
};

export default function AnalysisModal({ visible, loading, showNext, onClose }: AnalysisModalProps) {
  const insets = useSafeAreaInsets();

  return (
    <Modal
      animationType="slide"
      presentationStyle="fullScreen"
      statusBarTranslucent={true}
      visible={visible}
      testID="analysis-modal"
    >
      <SafeAreaView style={{ flex: 1, backgroundColor: 'white' }}>
        {/* Overlapping purple circles */}
        <View style={[styles.circlesContainer, { top: insets.top + 75, right: insets.right }]}>
          <View style={styles.circleOne} />
          <View style={styles.circleTwo} />
        </View>
        {/* Close button */}
        <Button
          onPress={onClose}
          style={{
            position: 'absolute',
            top: insets.top,
            left: insets.left,
            zIndex: 1,
            backgroundColor: 'transparent',
            height: 70,
          }}
          testID="close-modal"
        >
          <ButtonText style={{ fontSize: 70, lineHeight: 70, color: 'black' }}>×</ButtonText>
        </Button>
        {/* Modal content */}
        <Center className="flex-1 p-6">
          <VStack space="md" className="w-full p-6">
            {loading && (
              <>
                <Text className="text-center font-heading text-3xl">Analysing your speech...</Text>
                <ActivityIndicator size={48} color="gray" className="mt-4" testID="loading-indicator" />
              </>
            )}
            {showNext && (
              <Text className="text-center font-heading text-3xl" testID="analysis-complete">
                Analysis complete!
              </Text>
            )}
          </VStack>
        </Center>
      </SafeAreaView>
    </Modal>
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
    backgroundColor: '#512888B3',
    position: 'absolute',
    top: -115,
    right: -100,
  },
  circleTwo: {
    width: 204,
    height: 192,
    borderRadius: 100,
    backgroundColor: '#512888B3',
    position: 'absolute',
    top: -210,
    right: -35,
  },
});
