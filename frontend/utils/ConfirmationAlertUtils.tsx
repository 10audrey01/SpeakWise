import { Alert } from 'react-native';

interface ConfirmationAlertProps {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel?: () => void;
}

export const createConfirmationAlert = ({
  title,
  message,
  confirmText = 'OK',
  cancelText = 'Cancel',
  onConfirm,
  onCancel,
}: ConfirmationAlertProps) => {
  Alert.alert(title, message, [
    {
      text: cancelText,
      onPress: onCancel || (() => console.log('Cancel Pressed')),
      style: 'cancel',
    },
    {
      text: confirmText,
      onPress: onConfirm,
    },
  ]);
};