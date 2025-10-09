/**
 * App color palette organized by theme mode (light/dark).
 */

/** Primary color for light mode. */
const tintColorLight = '#0a7ea4';
/** Primary color for dark mode. */
const tintColorDark = '#fff';

/**
 * Theme color map used throughout the app.
 */
export const Colors = {
  light: {
    text: '#11181C',
    background: '#fff',
    tint: tintColorLight,
    icon: '#687076',
    tabIconDefault: '#687076',
    tabIconSelected: tintColorLight,
  },
  dark: {
    text: '#ECEDEE',
    background: '#151718',
    tint: tintColorDark,
    icon: '#9BA1A6',
    tabIconDefault: '#9BA1A6',
    tabIconSelected: tintColorDark,
  },
};

export type ThemeMode = keyof typeof Colors; 
export type AppColors = typeof Colors;
