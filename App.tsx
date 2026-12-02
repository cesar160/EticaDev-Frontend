import 'react-native-gesture-handler';
import { useEffect } from 'react';
import { StatusBar, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  Inter_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/inter';
import WelcomeScreen from './src/screens/auth/WelcomeScreen';
import LoginScreen from './src/screens/auth/LoginScreen';
import RegisterScreen from './src/screens/auth/RegisterScreen';
import AccountHomeScreen from './src/screens/home/AccountHomeScreen';
import HomeScreen from './src/screens/home/HomeScreen';
import LevelsScreen from './src/screens/levels/LevelsScreen';
import LessonIntroScreen from './src/screens/lessons/LessonIntroScreen';
import LessonContentScreen from './src/screens/lessons/LessonContentScreen';
import AssessmentIntroScreen from './src/screens/assessments/AssessmentIntroScreen';
import QuizScreen from './src/screens/assessments/QuizScreen';
import AssessmentResultScreen from './src/screens/assessments/AssessmentResultScreen';
import ChallengeIntroScreen from './src/screens/assessments/ChallengeIntroScreen';
import ChallengeQuizScreen from './src/screens/assessments/ChallengeQuizScreen';
import GamesScreen from './src/screens/games/GamesScreen';
import QuizReviewSelectionScreen from './src/screens/games/QuizReviewSelectionScreen';
import WordSearchGameScreen from './src/screens/games/WordSearchGameScreen';
import HangmanGameScreen from './src/screens/games/HangmanGameScreen';
import WordSearchSelectionScreen from './src/screens/games/WordSearchSelectionScreen';
import HangmanSelectionScreen from './src/screens/games/HangmanSelectionScreen';
import GamePlayScreen from './src/screens/games/GamePlayScreen';
import ProfileScreen from './src/screens/profile/ProfileScreen';
import BadgesScreen from './src/screens/progress/BadgesScreen';
import BadgeDetailScreen from './src/screens/progress/BadgeDetailScreen';
import EditNameScreen from './src/screens/profile/EditNameScreen';
import ChangePasswordScreen from './src/screens/profile/ChangePasswordScreen';
import DeleteAccountScreen from './src/screens/profile/DeleteAccountScreen';
import LegalScreen from './src/screens/legal/LegalScreen';
import ConsentsScreen from './src/screens/legal/ConsentsScreen';
import ArcoScreen from './src/screens/legal/ArcoScreen';
import StateScreen from './src/screens/system/StateScreen';
import DevMenuScreen from './src/screens/system/DevMenuScreen';
import type { RootStackParamList } from './src/navigation/types';
import { colors } from './src/theme';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  const [fontsReady] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    Inter_800ExtraBold,
  });

  useEffect(() => {
    StatusBar.setBarStyle('dark-content');
  }, []);

  if (!fontsReady) return <View style={{ flex: 1, backgroundColor: colors.background }} />;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <NavigationContainer>
          <Stack.Navigator initialRouteName="Welcome" screenOptions={{ headerShown: false }}>
            <Stack.Screen name="AccountHome" component={AccountHomeScreen} />
            <Stack.Screen name="Home" component={HomeScreen} />
            <Stack.Screen name="Levels" component={LevelsScreen} />
            <Stack.Screen name="LessonIntro" component={LessonIntroScreen} />
            <Stack.Screen name="LessonContent" component={LessonContentScreen} initialParams={{ step: 1 }} />
            <Stack.Screen name="AssessmentIntro" component={AssessmentIntroScreen} />
            <Stack.Screen name="AssessmentResult" component={AssessmentResultScreen} initialParams={{ variant: 'lesson-passed' }} />
            <Stack.Screen name="ChallengeIntro" component={ChallengeIntroScreen} />
            <Stack.Screen name="Challenge" component={ChallengeQuizScreen} />
            <Stack.Screen name="Games" component={GamesScreen} />
            <Stack.Screen name="QuizReviewSelection" component={QuizReviewSelectionScreen} initialParams={{ kind: 'quiz' }} />
            <Stack.Screen name="WordSearchSelection" component={WordSearchSelectionScreen} initialParams={{ kind: 'sopa' }} />
            <Stack.Screen name="HangmanSelection" component={HangmanSelectionScreen} initialParams={{ kind: 'ahorcado' }} />
            <Stack.Screen name="GamePlay" component={GamePlayScreen} />
            <Stack.Screen name="WordSearchGame" component={WordSearchGameScreen} />
            <Stack.Screen name="HangmanGame" component={HangmanGameScreen} />
            <Stack.Screen name="Quiz" component={QuizScreen} initialParams={{ variant: 'assessment' }} />
            <Stack.Screen name="Profile" component={ProfileScreen} />
            <Stack.Screen name="Badges" component={BadgesScreen} />
            <Stack.Screen name="BadgeDetail" component={BadgeDetailScreen} />
            <Stack.Screen name="EditName" component={EditNameScreen} />
            <Stack.Screen name="ChangePassword" component={ChangePasswordScreen} />
            <Stack.Screen name="DeleteAccount" component={DeleteAccountScreen} />
            <Stack.Screen name="Legal" component={LegalScreen} initialParams={{ type: 'TERMS' }} />
            <Stack.Screen name="Consents" component={ConsentsScreen} />
            <Stack.Screen name="Arco" component={ArcoScreen} />
            <Stack.Screen name="AppState" component={StateScreen} initialParams={{ variant: 'error' }} />
            <Stack.Screen name="DevMenu" component={DevMenuScreen} />
            <Stack.Screen name="Welcome" component={WelcomeScreen} />
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
          </Stack.Navigator>
        </NavigationContainer>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
