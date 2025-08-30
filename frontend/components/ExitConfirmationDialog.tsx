import React from 'react';
import { Modal, View, Text } from 'react-native';
import { Button, ButtonText } from '@/components/ui/button';
import { IconSymbol } from '@/components/ui/IconSymbol';

interface ExitConfirmationDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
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
      testID="exit-confirmation-modal"
    >
      <View style={{ 
        flex: 1, 
        justifyContent: 'center', 
        alignItems: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.5)' 
      }}>
        <View style={{
          backgroundColor: 'white',
          borderRadius: 12,
          padding: 24,
          margin: 20,
          maxWidth: 340,
          width: '90%',
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.25,
          shadowRadius: 8,
          elevation: 5,
        }}>
          {/* Header with title and close button */}
          <View style={{ 
            flexDirection: 'row', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            marginBottom: 16 
          }}>
            <Text style={{
              fontSize: 18,
              fontWeight: '600',
              color: '#1F2937',
              fontFamily: 'Poppins-Medium'
            }}>
              Are you sure you want to exit?
            </Text>
            <Button
              variant="outline"
              size="sm"
              onPress={onClose}
              testID="close-dialog-button"
              style={{ 
                padding: 4,
                borderColor: 'transparent',
                backgroundColor: 'transparent'
              }}
            >
              <IconSymbol name="xmark" size={20} color="#6B7280" />
            </Button>
          </View>

          {/* Body text */}
          <View style={{ marginBottom: 24 }}>
            <Text style={{
              fontSize: 14,
              lineHeight: 20,
              color: '#6B7280',
              fontFamily: 'Poppins-Regular'
            }}>
              If you exit now, you might miss feedback from the remaining prompts. Do you still want to leave?
            </Text>
          </View>

          {/* Footer buttons */}
          <View style={{ 
            flexDirection: 'row', 
            justifyContent: 'flex-end',
            gap: 12 
          }}>
            <Button
              variant="outline"
              size="sm"
              onPress={onClose}
              style={{
                paddingHorizontal: 20,
                paddingVertical: 8,
                borderColor: '#D1D5DB',
                backgroundColor: 'transparent'
              }}
            >
              <ButtonText style={{ 
                color: '#6B7280',
                fontFamily: 'Poppins-Medium',
                fontSize: 14
              }}>
                Cancel
              </ButtonText>
            </Button>
            
            <Button
              size="sm"
              onPress={onConfirm}
              style={{
                paddingHorizontal: 20,
                paddingVertical: 8,
                backgroundColor: '#7C3AED',
              }}
            >
              <ButtonText style={{ 
                color: 'white',
                fontFamily: 'Poppins-Medium',
                fontSize: 14
              }}>
                Confirm
              </ButtonText>
            </Button>
          </View>
        </View>
      </View>
    </Modal>
  );
}
