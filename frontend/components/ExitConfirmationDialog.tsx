import React from 'react';
import { Modal, View, Text } from 'react-native';
import { Button, ButtonText } from '@/components/ui/button';
import { IconSymbol } from '@/components/ui/IconSymbol';

interface ExitConfirmationDialogProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
  readonly onConfirm: () => void;
}

export default function ExitConfirmationDialog({ 
  isOpen, 
  onClose, 
  onConfirm 
}: ExitConfirmationDialogProps) {
  if (!isOpen) return null;

  return (
    <Modal
      transparent
      visible={isOpen}
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent={true}
      testID="exit-confirmation-modal"
    >
      <View className="flex-1 justify-center items-center bg-black/50">
        <View className="bg-white rounded-xl p-6 mx-5 max-w-[340px] w-[90%] shadow-lg">
          {/* Header with title and close button */}
          <View className="flex-row justify-between items-center mb-4">
            <Text className="text-lg font-semibold text-gray-800 font-[Poppins-Medium]">
              Are you sure you want to exit?
            </Text>
            <Button
              variant="outline"
              size="sm"
              onPress={onClose}
              testID="close-dialog-button"
              className="p-1 border-transparent bg-transparent"
            >
              <IconSymbol name="xmark" size={20} color="#6B7280" />
            </Button>
          </View>

          {/* Body text */}
          <View className="mb-6">
            <Text className="text-sm leading-5 text-gray-500 font-[Poppins-Regular]">
              If you exit now, you might miss feedback from the remaining prompts. Do you still want to leave?
            </Text>
          </View>

          {/* Footer buttons */}
          <View className="flex-row justify-end gap-3">
            <Button
              variant="outline"
              size="sm"
              onPress={onClose}
              className="px-5 py-2 border-gray-300 bg-transparent"
            >
              <ButtonText className="text-gray-500 font-[Poppins-Medium] text-sm">
                Cancel
              </ButtonText>
            </Button>
            
            <Button
              size="sm"
              onPress={onConfirm}
              className="px-5 py-2 bg-violet-600"
            >
              <ButtonText className="text-white font-[Poppins-Medium] text-sm">
                Confirm
              </ButtonText>
            </Button>
          </View>
        </View>
      </View>
    </Modal>
  );
}
