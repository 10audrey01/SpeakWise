/**
 * ExternalLink wraps expo-router's Link to open URLs while keeping normal behaviour
 */
import { Href, Link } from 'expo-router';
import { openBrowserAsync } from 'expo-web-browser';
import { type ComponentProps } from 'react';
import { Platform } from 'react-native';

/**
 * Props for {@link ExternalLink}.
 * - Accepts all Link props except `href` 
 */
type Props = Readonly<Omit<ComponentProps<typeof Link>, 'href'> & { href: Href & string }>;

/**
 * Renders a Link
 *
 * Behavior:
 * - On native (iOS/Android): prevent default and open in an in-app browser
 * - On web: fall through to the default Link navigation
 */
export function ExternalLink({ href, ...rest }: Props) {
  return (
    <Link
      target="_blank"
      {...rest}
      href={href}
      onPress={async (event) => {
        if (Platform.OS !== 'web') {
          event.preventDefault();
          await openBrowserAsync(href);
        }
      }}
    />
  );
}
