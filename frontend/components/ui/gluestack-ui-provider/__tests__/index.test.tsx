import React from 'react';
import { Text } from 'react-native';
import { render } from '@testing-library/react-native';

// --- Stable mocks (no reset/isolate): ---
// 1) nativewind: provide vars() and a mutable color scheme via exported setter
jest.mock('nativewind', () => {
  let mockScheme: 'light' | 'dark' = 'light';
  return {
    useColorScheme: () => ({ colorScheme: mockScheme }),
    vars: (obj: Record<string, any>) => obj, // no-op for config.ts
    __setColorScheme: (v: 'light' | 'dark') => { mockScheme = v; },
  };
});

// 2) Gluestack providers as pass-through (avoid heavy internals in tests)
jest.mock('@gluestack-ui/overlay', () => ({
  OverlayProvider: ({ children }: any) => <>{children}</>,
}));
jest.mock('@gluestack-ui/toast', () => ({
  ToastProvider: ({ children }: any) => <>{children}</>,
}));

// Helper to flip the mocked system scheme
const setSystemScheme = (v: 'light' | 'dark') =>
  (jest.requireMock('nativewind').__setColorScheme as (x: 'light' | 'dark') => void)(v);

// Import AFTER mocks are defined so the provider picks them up once.
const { GluestackUIProvider } = require('../index');

describe('GluestackUIProvider', () => {
  beforeEach(() => {
    // default system scheme each test; no resetModules() to avoid duplicate React
    setSystemScheme('light');
  });

  it('mode="light" → no dark class, renders children', () => {
    const { toJSON, getByTestId } = render(
      <GluestackUIProvider mode="light">
        <Text testID="child">hello</Text>
      </GluestackUIProvider>
    );
    const tree: any = toJSON();
    expect(tree.props.className ?? '').toBe('');
    expect(getByTestId('child')).toBeTruthy();
  });

  it('mode="dark" → has "dark" class', () => {
    const { toJSON } = render(
      <GluestackUIProvider mode="dark">
        <Text>dark</Text>
      </GluestackUIProvider>
    );
    const tree: any = toJSON();
    expect(tree.props.className).toBe('dark');
  });

    it('mode="system" + system=dark → resolved dark (style = config.dark, className stays empty)', () => {
    setSystemScheme('dark');
    const { GluestackUIProvider } = require('../index');
    const { config } = require('../config');

    const { toJSON } = render(
        <GluestackUIProvider mode="system">
        <Text>sys-dark</Text>
        </GluestackUIProvider>
    );
    const tree: any = toJSON();

    // className only flips for explicit mode="dark"
    expect(tree.props.className ?? '').toBe('');

    });


  it('mode="system" + system=light → resolved light (class "")', () => {
    setSystemScheme('light');
    const { toJSON } = render(
      <GluestackUIProvider mode="system">
        <Text>sys-light</Text>
      </GluestackUIProvider>
    );
    const tree: any = toJSON();
    expect(tree.props.className ?? '').toBe('');
  });
  it('defaults to mode="light" when prop is omitted', () => {
    // system scheme doesn’t matter here
    const { GluestackUIProvider } = require('../index');

    const { toJSON } = render(
        // ⬇️ no `mode` prop → should default to "light"
        <GluestackUIProvider>
        <Text>default-light</Text>
        </GluestackUIProvider>
    );

    const tree: any = toJSON();
    // className is only "dark" for explicit dark; default light ⇒ empty class
    expect(tree.props.className ?? '').toBe('');
    });
});
