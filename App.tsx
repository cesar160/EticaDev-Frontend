import { useEffect, useState } from "react";
import {
  BackHandler,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import {
  useFonts,
  Inter_400Regular,
  Inter_600SemiBold,
  Inter_700Bold,
  Inter_800ExtraBold,
} from "@expo-google-fonts/inter";
import { Hero, Decoration, background, type Screen } from "./src/Hero";
import { Action, Form, styles } from "./src/Form";

export default function App() {
  const [screen, setScreen] = useState<Screen>("welcome");
  const [ready, fontError] = useFonts({
    Inter_400Regular,
    Inter_600SemiBold,
    Inter_700Bold,
    Inter_800ExtraBold,
  });
  const { width, height } = useWindowDimensions();
  const canvas = Math.min(width, 490);
  const scale = canvas / 393;
  useEffect(() => {
    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        if (screen === "welcome") return false;
        setScreen(screen === "register" ? "login" : "welcome");
        return true;
      },
    );
    return () => subscription.remove();
  }, [screen]);
  if (!ready && !fontError)
    return <View style={{ flex: 1, backgroundColor: background }} />;
  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={{ flex: 1, alignItems: "center", backgroundColor: background }}
    >
      <StatusBar
        barStyle="dark-content"
        translucent
        backgroundColor="transparent"
      />
      <ScrollView
        key={screen}
        keyboardShouldPersistTaps="handled"
        style={{ width: canvas }}
        contentContainerStyle={{ minHeight: height }}
      >
        {screen === "welcome" && (
          <Decoration screen={screen} scale={scale} bottom />
        )}
        <Hero screen={screen} scale={scale} />
        {screen === "welcome" ? (
          <View
            style={{
              alignItems: "center",
              paddingHorizontal: 18,
              paddingTop: 20 * scale,
              paddingBottom: 106 * scale,
            }}
          >
            <Text
              accessibilityRole="header"
              style={[styles.title, { fontSize: 40 }]}
            >
              Hola, soy Tapi
            </Text>
            <Text style={styles.subtitle}>
              Seré tu mascota de aprendizaje sobre código de ética.
            </Text>
            <View style={{ width: "100%", marginTop: 48 * scale }}>
              <Action label="Continuar" onPress={() => setScreen("login")} />
            </View>
          </View>
        ) : (
          <Form
            register={screen === "register"}
            switchForm={() =>
              setScreen(screen === "login" ? "register" : "login")
            }
          />
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
