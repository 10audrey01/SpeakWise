import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import 'react-native-reanimated';
import '../global.css';
import BootSplash from "react-native-bootsplash";
import { useColorScheme } from '@/hooks/useColorScheme';
import ProfileScreen from './(tabs)/profile';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';

function RootNavigator() {
  const colorScheme = useColorScheme();
  const { user, isLoading } = useAuth();
  const [loaded] = useFonts({
    'Poppins-Regular': require('../assets/fonts/Poppins-Regular.ttf'),
    'Poppins-Bold': require('../assets/fonts/Poppins-Bold.ttf'),
    'Poppins-Medium': require('../assets/fonts/Poppins-Medium.ttf'),
  });

  useEffect(() => {
    const hideBootSplash = async () => {
      console.log(isLoading)
      if (!isLoading && loaded) {
        await BootSplash.hide({fade: true});
        console.log("Hid bootsplash")
      }
    };
    
    hideBootSplash();
  }, [isLoading, loaded]);



  // Keep showing splash screen while loading
  if (!loaded || isLoading) {
    return null;
  }

  // Show login/profile screen if user is not authenticated
  if (!user) {
    return <ProfileScreen />;
  }

  // Show main app if user is authenticated
  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack>
        <Stack.Screen
          name="(tabs)"
          options={{
            headerShown: false,
            // These two lines supply the text used for the iOS back button on subsequent screens
            title: 'Profile',
            headerBackTitle: 'Profile',
          }}
        />
        <Stack.Screen name="FeedbackHistoryScreen" />
        <Stack.Screen name="+not-found" />
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <RootNavigator />
    </AuthProvider>
  );
}
