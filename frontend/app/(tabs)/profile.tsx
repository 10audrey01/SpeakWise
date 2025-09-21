import { Button, ButtonText } from '@/components/ui/button';
import { Center } from '@/components/ui/center';
import { GluestackUIProvider } from '@/components/ui/gluestack-ui-provider';
import { VStack } from '@/components/ui/vstack';
import { GoogleSignin, GoogleSigninButton } from '@react-native-google-signin/google-signin';
import { GoogleAuthProvider, onAuthStateChanged, signInWithCredential, signOut } from 'firebase/auth';
import { useEffect, useState } from 'react';
import { Alert, Image, Modal, ScrollView, StyleSheet, Text, View } from 'react-native';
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

  const handleLogout = async () => {
    try {
      await GoogleSignin.signOut();
      await signOut(auth);
      Alert.alert('Success', 'You have been logged out');
    } catch (error) {
      console.error('Logout error:', error);
      Alert.alert('Error', 'Failed to log out. Please try again.');
    }
  };

  if (!user) {
    return (
      <Modal visible={true} animationType="slide">
        <GluestackUIProvider>
          <ScrollView className="flex-1" style={{ backgroundColor: 'white' }}>
            {/* Circles */}
            <View style={[styles.circlesContainer, { top: insets.top + 75 }]}>
              <View style={styles.circleOne} />
              <View style={styles.circleTwo} />
            </View>

            <View style={{ height: 80 }} />

            <Center>
              <VStack space="sm" className="items-center">
                <Text className="text-center font-heading text-3xl font-bold">Welcome!</Text>
                <Text className="text-medium text-center font-heading text-gray-900">
                  Improve your speech with <Text className="font-bold">SpeakWise.</Text>
                </Text>
              </VStack>
            </Center>

            <Center className="p-6">
              <Image
                source={require('@/assets/images/undraw-respond.png')}
                style={{ width: 180, height: 180, resizeMode: 'contain' }}
              />
            </Center>

            <Center>
              <Text className="px-10 text-center text-gray-700">
                Sorem ipsum dolor sit amet, consectetur adipiscing elit. Nunc vulputate libero et
              </Text>
            </Center>

            <Center className="mt-8 px-6">
              <GoogleSigninButton onPress={onGoogleButtonPress} />
            </Center>
          </ScrollView>
        </GluestackUIProvider>
      </Modal>
    );
  }

  // Logged in view
  return (
    <GluestackUIProvider>
      <ScrollView className="flex-1" style={{ backgroundColor: 'white' }}>
        <View style={{ padding: 20, paddingTop: insets.top + 20 }}>
          <Center>
            <VStack space="xl" className="w-full items-center">
              <Image
                source={{ uri: user.photoURL || 'https://via.placeholder.com/100' }}
                style={{ width: 100, height: 100, borderRadius: 50 }}
              />
              <Text className="text-xl font-bold">{user.displayName}</Text>
              <Text className="text-gray-600">{user.email}</Text>

              <Button size="lg" variant="solid" action="negative" onPress={handleLogout} className="mt-8 w-full">
                <ButtonText>Logout</ButtonText>
              </Button>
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
