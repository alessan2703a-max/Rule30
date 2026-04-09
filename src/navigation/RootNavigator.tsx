import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { WelcomeScreen } from '../screens/WelcomeScreen';
import { CreateChallengeScreen } from '../screens/CreateChallengeScreen';
import { TodayScreen } from '../screens/TodayScreen';
import { ProgressScreen } from '../screens/ProgressScreen';
import { ChallengeDetailsScreen } from '../screens/ChallengeDetailsScreen';
import type { RootStackParamList } from './types';
import { theme } from '../theme/theme';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: theme.colors.bg },
        headerTintColor: theme.colors.text,
        headerShadowVisible: false,
        contentStyle: { backgroundColor: theme.colors.bg },
      }}
    >
      <Stack.Screen name="Welcome" component={WelcomeScreen} options={{ headerShown: false }} />
      <Stack.Screen name="CreateChallenge" component={CreateChallengeScreen} options={{ title: 'Create' }} />
      <Stack.Screen name="Today" component={TodayScreen} options={{ title: '' }} />
      <Stack.Screen name="Progress" component={ProgressScreen} options={{ title: 'Progress' }} />
      <Stack.Screen name="ChallengeDetails" component={ChallengeDetailsScreen} options={{ title: 'Challenge' }} />
    </Stack.Navigator>
  );
}

