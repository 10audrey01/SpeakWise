import { Center } from '@/components/ui/center';
import { GluestackUIProvider } from '@/components/ui/gluestack-ui-provider';
import { VStack } from '@/components/ui/vstack';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { GoogleAuthProvider, onAuthStateChanged, signInWithCredential, signOut } from 'firebase/auth';
import { useEffect, useState } from 'react';
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { auth } from '../../config/firebaseConfig';

GoogleSignin.configure({
  webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID!,
});

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const [user, setUser] = useState(auth.currentUser);

  // Observe login state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      if (user) {
        console.log('✅ User logged in:', user.email);
      }
    });
    return unsubscribe;
  }, []);

  const onGoogleButtonPress = async () => {
    try {
      await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
      const response = await GoogleSignin.signIn();
      const idToken = response.data?.idToken;
      if (!idToken) {
        throw new Error('No idToken returned from Google Sign-In');
      }
      const googleCredential = GoogleAuthProvider.credential(idToken);
      await signInWithCredential(auth, googleCredential);
    } catch (error) {
      console.error('Google Sign-In error:', {
        code: error.code,
        message: error.message,
        nativeError: JSON.stringify(error),
      });
      Alert.alert('Error', 'Failed to sign in with Google. Please try again.');
    }
  };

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

  const confirmLogOut = () => {
    Alert.alert('Confirm Logout', 'Are you sure you want to log out? You must be signed in to use the app.', [
      {
        text: 'Cancel',
        style: 'cancel',
      },
      {
        text: 'Log Out',
        style: 'destructive',
        onPress: handleLogOut,
      },
    ]);
  };

  if (!user) {
    return (
      <GluestackUIProvider>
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

          {/* Google Button */}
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
      <ScrollView className="flex-1" style={{ backgroundColor: 'white' }}>
        {/* Decorative circles */}
        <View style={[styles.circlesContainer, { top: insets.top + 75, right: insets.right }]}>
          <View style={styles.circleOneLoggedIn} />
          <View style={styles.circleTwoLoggedIn} />
        </View>

        <View style={{ padding: 40, paddingTop: insets.top + 20 }}>
          <Center>
            <VStack space="2xl" className="w-full items-center">
              <Image
                source={{ uri: user.photoURL || 'https://via.placeholder.com/100' }}
                style={{ width: 100, height: 100, borderRadius: 50 }}
              />
              <VStack space="sm" className="items-center">
                <Text className="mt-2 text-3xl font-bold">{user.displayName}</Text>
                <Text className="text-base text-gray-600">{user.email}</Text>
              </VStack>

              <Pressable android_ripple={{ color: '#e5e5e5' }} style={styles.shadow} className="w-full rounded-xl">
                {({ pressed }) => (
                  <View
                    className={`flex-row items-center justify-center rounded-xl py-3 ${
                      pressed ? 'bg-gray-100' : 'bg-white'
                    }`}
                  >
                    <Text className="font-medium text-lg text-gray-700">Settings and Preferences</Text>
                  </View>
                )}
              </Pressable>
              <Pressable android_ripple={{ color: '#e5e5e5' }} style={styles.shadow} className="w-full rounded-xl">
                {({ pressed }) => (
                  <View
                    className={`flex-row items-center justify-center rounded-xl py-3 ${
                      pressed ? 'bg-gray-100' : 'bg-white'
                    }`}
                  >
                    <Text className="font-medium text-lg text-gray-700">View Tutorial</Text>
                  </View>
                )}
              </Pressable>
              <Pressable
                android_ripple={{ color: '#e5e5e5' }}
                onPress={confirmLogOut}
                style={styles.shadow}
                className="w-full rounded-xl"
              >
                {({ pressed }) => (
                  <View
                    className={`flex-row items-center justify-center rounded-xl py-3 ${
                      pressed ? 'bg-red-600' : 'bg-red-500'
                    }`}
                  >
                    <Text className="font-medium text-lg text-gray-700 text-white">Log Out</Text>
                  </View>
                )}
              </Pressable>
            </VStack>
          </Center>
        </View>
      </ScrollView>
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
    elevation: 5, // Android
  },
});
