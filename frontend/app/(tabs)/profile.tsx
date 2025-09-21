import { Button, ButtonText } from '@/components/ui/button';
import { Center } from '@/components/ui/center';
import { GluestackUIProvider } from '@/components/ui/gluestack-ui-provider';
import { VStack } from '@/components/ui/vstack';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { GoogleAuthProvider, onAuthStateChanged, signInWithCredential } from 'firebase/auth';
import { useEffect } from 'react';
import { Alert, Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { auth } from '../../config/firebaseConfig';

GoogleSignin.configure({
  webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID!,
});

export default function RegisterLoginScreen() {
  const insets = useSafeAreaInsets();

  // Observe login state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        console.log('✅ User logged in:', user.email);
        Alert.alert('Welcome!', `Signed in as ${user.email}`);
        // TODO: navigate to HomeScreen
      }
    });
    return unsubscribe;
  }, []);

  const onGoogleButtonPress = async () => {
    try {
      // Check if device supports Google Play Services
      await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
      // Trigger sign-in
      const response = await GoogleSignin.signIn();
      const idToken = response.data?.idToken;
      if (!idToken) {
        throw new Error('No idToken returned from Google Sign-In');
      }

      // Create Firebase credential
      const googleCredential = GoogleAuthProvider.credential(idToken);

      // Sign in to Firebase
      await signInWithCredential(auth, googleCredential);
    } catch (error) {
      console.error('Google Sign-In error:', {
        code: error.code,
        message: error.message,
        nativeError: JSON.stringify(error), // full dump
      });
      Alert.alert('Error', 'Failed to sign in with Google. Please try again.');
    }
  };

  return (
    <GluestackUIProvider>
      <ScrollView className="flex-1" style={{ backgroundColor: 'white' }}>
        {/* Circles */}
        <View style={[styles.circlesContainer, { top: insets.top + 75 }]}>
          <View style={styles.circleOne} />
          <View style={styles.circleTwo} />
        </View>

        {/* Spacer */}
        <View style={{ height: 80 }} />

        {/* Header */}
        <Center>
          <VStack space="sm" className="items-center">
            <Text className="text-center font-heading text-3xl font-bold">Welcome!</Text>
            <Text className="text-medium text-center font-heading text-gray-900">
              Improve your speech with <Text className="font-bold">SpeakWise.</Text>
            </Text>
          </VStack>
        </Center>

        {/* Illustration */}
        <Center className="p-6">
          <Image
            source={require('@/assets/images/undraw-respond.png')}
            style={{ width: 180, height: 180, resizeMode: 'contain' }}
          />
        </Center>

        {/* Info text */}
        <Center>
          <Text className="px-10 text-center text-gray-700">
            Sorem ipsum dolor sit amet, consectetur adipiscing elit. Nunc vulputate libero et
          </Text>
        </Center>

        {/* Google Button */}
        <Center className="mt-8 px-6">
          <Button
            size="xl"
            variant="solid"
            action="secondary"
            className="flex-row items-center justify-center rounded-xl bg-white p-4"
            onPress={onGoogleButtonPress}
          >
            <Image
              source={{
                uri: 'https://upload.wikimedia.org/wikipedia/commons/5/53/Google_%22G%22_Logo.svg',
              }}
              style={{ width: 20, height: 20, marginRight: 10 }}
            />
            <ButtonText className="font-semibold text-gray-900">Continue with Google</ButtonText>
          </Button>
        </Center>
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
    backgroundColor: '#F87171',
    position: 'absolute',
    top: -120,
    left: -50,
    opacity: 0.9,
  },
  circleTwo: {
    width: 160,
    height: 160,
    borderRadius: 100,
    backgroundColor: '#F43F5E',
    position: 'absolute',
    top: -70,
    left: -100,
    opacity: 0.8,
  },
});
