import { Alert } from 'react-native';

/**
 * Confirmation Alert
 * - `confirmText` and `cancelText` default to "Ok" and "Cancel".
 * - `onCancel` is optional 
 */
interface ConfirmationAlertProps {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel?: () => void;
}

/**
 *
 * @param params Confirmation options including title, message and callbacks
 */
export const createConfirmationAlert = ({
  title,
  message,
  confirmText = 'Ok',
  cancelText = 'Cancel',
  onConfirm,
  onCancel,
}: ConfirmationAlertProps) => {
  const noop = () => {};
  Alert.alert(title, message, [
    {
      text: cancelText,
      onPress: onCancel || noop,
      style: 'cancel',
    },
    {
      text: confirmText,
      onPress: onConfirm,
    },
  ]);
};