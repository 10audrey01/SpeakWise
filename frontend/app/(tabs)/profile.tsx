/**
 * ProfileScreen
 *
 * Handles authentication and profile UI.
 * - When not signed in: shows welcome + Google sign-in CTA.
 * - When signed in: shows profile info and navigation actions.
 *
 * Notes:
 * - Firebase auth state is observed to keep the UI in sync.
 * - Google Sign-In token is exchanged for a Firebase credential.
 */
import CustomButton from '@/components/CustomButton';
import OnboardingTutorial from '@/components/OnboardingTutorial';
import { Center } from '@/components/ui/center';
import { GluestackUIProvider } from '@/components/ui/gluestack-ui-provider';
import { VStack } from '@/components/ui/vstack';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { GoogleAuthProvider, onAuthStateChanged, signInWithCredential, signOut } from 'firebase/auth';
import { useEffect, useState } from 'react';
import { Alert, Image, Modal, Pressable, ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { auth } from '../../config/firebaseConfig';

import { useRouter } from 'expo-router';

GoogleSignin.configure({
  webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID!,
});

export default function ProfileScreen() {
  const router = useRouter();

  const insets = useSafeAreaInsets();
  const [user, setUser] = useState(auth.currentUser);
  const [showTutorial, setShowTutorial] = useState(false);

  // Observe login state and update local `user`.
  // Keeps UI responsive to sign-in/out events coming from other parts of the app.
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      if (u) console.log('✅ User logged in:', u.email);
    });
    return unsubscribe;
  }, []);

  // Trigger Google Sign-In and handle Firebase exchange.
  // Errors are surfaced to the user with an alert.
  const onGoogleButtonPress = async () => {
    try {
      await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
      const response = await GoogleSignin.signIn();
      const idToken = response.data?.idToken;
      if (!idToken) throw new Error('No idToken returned from Google Sign-In');
      const googleCredential = GoogleAuthProvider.credential(idToken);
      await signInWithCredential(auth, googleCredential);
    } catch (error) {
      // Log useful details for debugging, but show a simple message to users
      console.error('Google Sign-In error:', {
        code: (error as any).code,
        message: (error as any).message,
        nativeError: JSON.stringify(error),
      });
      Alert.alert('Error', 'Failed to sign in with Google. Please try again.');
    }
  };

  // Sign out both Google and Firebase sessions (best-effort).
  // Inform the user on success or failure.
  const handleLogOut = async () => {
    try {
      await GoogleSignin.signOut();
      await signOut(auth);
      Alert.alert('Success', 'You have been logged out');
    } catch (error) {
      console.error('Logout error:', error);
      Alert.alert('Error', 'Failed to log out. Please try again.');
    }
  };

  // Ask the user to confirm logout — prevents accidental sign-out.
  const confirmLogOut = () => {
    Alert.alert('Confirm Logout', 'Are you sure you want to log out? You must be signed in to use the app.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log Out', style: 'destructive', onPress: handleLogOut },
    ]);
  };

  if (!user) {
    return (
      <GluestackUIProvider>
        <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
        <ScrollView className="flex-1 bg-white">
          {/* Decorative circles */}
          <View style={[styles.circlesContainer, { top: insets.top + 75, right: insets.right }]}>
            <View style={styles.circleOne} />
            <View style={styles.circleTwo} />
          </View>

          <View className="h-64" />

          {/* Headings */}
          <Center>
            <VStack space="lg" className="items-center">
              <Text className="text-4xl font-bold text-gray-800">Welcome!</Text>
              <Text className="px-8 text-center text-xl text-gray-700">
                Improve your speech with <Text className="font-bold">SpeakWise.</Text>
              </Text>
            </VStack>
          </Center>

          {/* Illustration */}
          <Center className="p-8">
            <Image source={require('@/assets/images/undraw-respond.png')} className="h-48 w-72" resizeMode="contain" />
          </Center>

          {/* Subtext */}
          <Center>
            <Text className="px-10 text-center text-xl text-gray-600">
              Practice speaking with confidence and get feedback designed just for you 🤩
            </Text>
          </Center>

          {/* Google Button - primary action for unauthenticated users */}
          <Center className="mt-12 px-12">
            <Pressable
              onPress={onGoogleButtonPress}
              android_ripple={{ color: '#e5e5e5' }}
              style={styles.shadow}
              className="w-full rounded-xl"
            >
              {({ pressed }) => (
                <View
                  className={`flex-row items-center justify-center rounded-xl py-3 ${
                    pressed ? 'bg-gray-100' : 'bg-white'
                  }`}
                >
                  <Image
                    source={require('@/assets/images/google-logo.png')}
                    className="mr-3 h-6 w-6"
                    resizeMode="contain"
                  />
                  <Text className="font-medium text-lg text-gray-700">Continue with Google</Text>
                </View>
              )}
            </Pressable>
          </Center>
        </ScrollView>
      </GluestackUIProvider>
    );
  }

  // Logged in view
  return (
    <GluestackUIProvider>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      <ScrollView className="flex-1" style={{ backgroundColor: 'white' }}>
        {/* Decorative circles for logged-in layout */}
        <View style={[styles.circlesContainer, { top: insets.top + 75, right: insets.right }]}>
          <View style={styles.circleOneLoggedIn} />
          <View style={styles.circleTwoLoggedIn} />
        </View>

        <View style={{ padding: 40, paddingTop: insets.top + 20 }}>
          <Center>
            <VStack space="2xl" className="w-full items-center">
              {/* Avatar and basic user info */}
              <Image
                source={{ uri: user.photoURL || 'https://via.placeholder.com/100' }}
                style={{ width: 100, height: 100, borderRadius: 50 }}
              />
              <VStack space="sm" className="items-center">
                <Text className="mt-2 text-3xl font-bold" allowFontScaling={true}>
                  {user.displayName}
                </Text>
                <Text className="text-base text-gray-600" allowFontScaling={true}>
                  {user.email}
                </Text>
              </VStack>

              {/* Action buttons: settings, tutorial, history, log out */}
              <CustomButton
                text="Settings and Preferences"
                onPress={() => {}}
                pressedBg="bg-gray-100"
                defaultBg="bg-white"
                iconName="gear"
              />
              <CustomButton
                text="View Tutorial"
                onPress={() => setShowTutorial(true)}
                pressedBg="bg-gray-100"
                defaultBg="bg-white"
                iconName="lightbulb.fill"
              />
              <CustomButton
                text="Feedback History"
                onPress={() => router.push('/FeedbackHistoryScreen')}
                pressedBg="bg-gray-100"
                defaultBg="bg-white"
                iconName="clock.arrow.trianglehead.counterclockwise.rotate.90"
              />
              <CustomButton
                text="Log Out"
                onPress={confirmLogOut}
                pressedBg="bg-red-600"
                defaultBg="bg-red-500"
                textClassName="font-medium text-lg text-white"
                iconName="rectangle.portrait.and.arrow.right"
              />
            </VStack>
          </Center>
        </View>
      </ScrollView>

      {/* Full-screen tutorial */}
      <Modal
        animationType="slide"
        presentationStyle="fullScreen"
        visible={showTutorial}
        onRequestClose={() => setShowTutorial(false)}
        testID="tutorial-modal"
      >
        <OnboardingTutorial onFinish={() => setShowTutorial(false)} />
      </Modal>
    </GluestackUIProvider>
  );
}

const styles = StyleSheet.create({
  circlesContainer: {
    position: 'absolute',
    zIndex: 2,
  },
  circleOne: {
    width: 160,
    height: 160,
    borderRadius: 100,
    backgroundColor: '#F74C7AB2',
    position: 'absolute',
    top: -205,
    left: -410,
    opacity: 0.9,
  },
  circleTwo: {
    width: 160,
    height: 160,
    borderRadius: 100,
    backgroundColor: '#F74C7AB2',
    position: 'absolute',
    top: -125,
    left: -460,
    opacity: 0.8,
  },
  circleOneLoggedIn: {
    width: 204,
    height: 192,
    borderRadius: 100,
    backgroundColor: '#F74C7AB2',
    position: 'absolute',
    top: -220,
    right: -140,
  },
  circleTwoLoggedIn: {
    width: 204,
    height: 192,
    borderRadius: 100,
    backgroundColor: '#F74C7AB2',
    position: 'absolute',
    top: -280,
    right: -45,
  },
  shadow: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
});
