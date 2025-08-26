import React, { useEffect, useMemo } from 'react';
import { config } from './config';
import { View, ViewProps } from 'react-native';
import { OverlayProvider } from '@gluestack-ui/overlay';
import { ToastProvider } from '@gluestack-ui/toast';
import { useColorScheme } from 'nativewind';

export type ModeType = 'light' | 'dark' | 'system';

export function GluestackUIProvider({
  mode = 'light',
  ...props
}: {
  mode?: ModeType;
  children?: React.ReactNode;
  style?: ViewProps['style'];
}) {
  // Use the 'dark' class for manual dark mode toggling with Tailwind (darkMode: 'class').
  // If mode is 'system', resolve to the current OS color scheme.
  // This enables both manual and automatic dark mode support.
  // Note: Without 'darkMode: "class"' in tailwind.config.js, tests will fail when manually setting color scheme.
  const { colorScheme } = useColorScheme();

  const className = useMemo(() => (mode === 'dark' ? 'dark' : ''), [mode]);

  // Map 'system' mode to the current color scheme
  const resolvedMode: 'light' | 'dark' = mode === 'system' ? (colorScheme === 'dark' ? 'dark' : 'light') : mode;

  return (
    <View className={className} style={[config[resolvedMode], { flex: 1, height: '100%', width: '100%' }, props.style]}>
      <OverlayProvider>
        <ToastProvider>{props.children}</ToastProvider>
      </OverlayProvider>
    </View>
  );
}
