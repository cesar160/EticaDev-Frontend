import 'react-native-gesture-handler';
import { useEffect } from 'react';
import { StatusBar, StyleSheet, Text, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  Inter_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/inter';
import TapiMascot from './src/components/mascot/TapiMascot';
import type { RootStackParamList } from './src/navigation/types';
import { colors, fontFamily, spacing, typography } from './src/theme';

const Stack = createNativeStackNavigator<RootStackParamList>();

function FoundationScreen() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.content}>
        <TapiMascot mood="saludando" size={180} label="Tapi da la bienvenida" />
        <Text style={styles.title}>ÉticaDev</Text>
        <Text style={styles.caption}>Base de la aplicación lista.</Text>
      </View>
    </SafeAreaView>
  );
}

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

  if (!fontsReady) return <View style={styles.boot} />;

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <NavigationContainer>
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Foundation" component={FoundationScreen} />
          </Stack.Navigator>
        </NavigationContainer>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  boot: { flex: 1, backgroundColor: colors.background },
  safeArea: { flex: 1, backgroundColor: colors.background },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.lg,
    paddingHorizontal: spacing.xl,
  },
  title: {
    color: colors.ink,
    fontFamily: fontFamily.extrabold,
    fontSize: typography.size.heading,
  },
  caption: {
    color: colors.inkMuted,
    fontFamily: fontFamily.regular,
    fontSize: typography.size.body,
    textAlign: 'center',
  },
});
