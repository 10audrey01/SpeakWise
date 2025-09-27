// /navigation/RootStack.tsx
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import ProfileScreen from '@/app/(tabs)/profile';
import OverviewScreen from '@/app/FeedbackOverview';
import FeedbackHistoryModal from '@/app/FeedbackHistoryModal';

export type RootStackParamList = {
  Profile: undefined;
  Overview: undefined;
  FeedbackHistory: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootStack() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="Profile" component={ProfileScreen} />
        <Stack.Screen name="Overview" component={OverviewScreen} />
        <Stack.Screen
          name="FeedbackHistory"
          component={FeedbackHistoryModal}
          options={{ presentation: 'modal', headerShown: false }} // modal style
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
