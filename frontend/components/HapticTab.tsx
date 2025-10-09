/**
 * HapticTab wraps the bottom tab bar pressable to add a light haptic feedback on iOS
 * when a tab is pressed. 
 */
import { BottomTabBarButtonProps } from '@react-navigation/bottom-tabs';
import { PlatformPressable } from '@react-navigation/elements';
import * as Haptics from 'expo-haptics';

type HapticTabProps = Readonly<BottomTabBarButtonProps>;

/**
 * Bottom tab button that triggers a light haptic impact on iOS onPressIn.
 *
 * @param props Bottom tab bar button props
 * @returns React.ReactElement
 */
export function HapticTab(props: HapticTabProps) {
  return (
    <PlatformPressable
      {...props}
      onPressIn={(ev) => {
        if (process.env.EXPO_OS === 'ios') {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }
        props.onPressIn?.(ev);
      }}
    />
  );
}
