import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Builds storage key for onboarding flag.
 */
const keyFor = (uid: string) => `onboarding_seen_${uid}`;

/**
 * Read whether a specific user has completed onboarding
 * - Returns `false` on any read error or missing value.
 *
 * @param uid Firebase auth user ID
 * @returns boolean flag indicating onboarding completion
 */
export async function getHasSeenOnboarding(uid: string): Promise<boolean> {
  try {
    const v = await AsyncStorage.getItem(keyFor(uid));
    return v === 'true';
  } catch {
    return false;
  }
}

/**
 * Persist a flag that a specific user has completed onboarding.
 * - Silently ignores storage errors by design to avoid disrupting UX.
 *
 * @param uid Firebase auth user ID
 */
export async function setHasSeenOnboarding(uid: string): Promise<void> {
  try {
    await AsyncStorage.setItem(keyFor(uid), 'true');
  } catch {
  }
}
