/**
 * ThemedView is a wrapper over React Native's View that automatically applies
 * a background color based on the current theme (light/dark), with optional
 * per-theme overrides.
 */
import { View, type ViewProps } from 'react-native';

import { useThemeColor } from '@/hooks/useThemeColor';

/**
 * Props for {@link ThemedView}.
 *
 * @property lightColor Optional override for the light theme background color.
 * @property darkColor Optional override for the dark theme background color.
 *
 * Inherits all standard React Native ViewProps.
 */
export type ThemedViewProps = Readonly<
  ViewProps & {
    lightColor?: string;
    darkColor?: string;
  }
>;

/**
 * A View that automatically resolves its background color from the active theme
 * using the `useThemeColor` hook, with optional per-theme overrides.
 */
export function ThemedView({ style, lightColor, darkColor, ...otherProps }: ThemedViewProps) {
  const backgroundColor = useThemeColor({ light: lightColor, dark: darkColor }, 'background');

  return <View style={[{ backgroundColor }, style]} {...otherProps} />;
}
