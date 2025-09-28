import AsyncStorage from '@react-native-async-storage/async-storage';

const keyFor = (uid: string) => `onboarding_seen_${uid}`;

export async function getHasSeenOnboarding(uid: string): Promise<boolean> {
  try {
    const v = await AsyncStorage.getItem(keyFor(uid));
    return v === 'true';
  } catch {
    return false;
  }
}

export async function setHasSeenOnboarding(uid: string): Promise<void> {
  try {
    await AsyncStorage.setItem(keyFor(uid), 'true');
  } catch {
  }
}

/** Optional helper if you ever want a “View Tutorial Again” */
export async function clearHasSeenOnboarding(uid: string): Promise<void> {
  try {
    await AsyncStorage.removeItem(keyFor(uid));
  } catch {
  }
}
