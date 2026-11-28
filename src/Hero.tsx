import { Image, View, Text } from "react-native";
import { shapes } from "./artwork";

export type Screen = keyof typeof shapes;
export const background = "#f5f6f7";
const mascots = {
  welcome: {
    source: require("../assets/tapi-welcome.png"),
    x: 66,
    y: 226,
    w: 260,
    h: 260,
  },
  login: {
    source: require("../assets/tapi-login.png"),
    x: 99,
    y: 125,
    w: 196,
    h: 245,
  },
  register: {
    source: require("../assets/tapi-register.png"),
    x: 62,
    y: 105,
    w: 270,
    h: 221,
  },
};

export function Decoration({
  screen,
  scale,
  bottom = false,
}: {
  screen: Screen;
  scale: number;
  bottom?: boolean;
}) {
  return shapes[screen]
    .filter((shape) => shape.y > 700 === bottom)
    .map((shape) => (
      <Image
        key={shape.y}
        accessible={false}
        resizeMode="stretch"
        source={shape.source}
        style={{
          position: "absolute",
          left: shape.x * scale,
          ...(bottom
            ? { bottom: (852 - shape.y - shape.height) * scale }
            : { top: shape.y * scale }),
          width: shape.width * scale,
          height: shape.height * scale,
          transform: [
            { rotate: String(shape.rotation) + "deg" },
            { scaleY: shape.flip ? -1 : 1 },
          ],
        }}
      />
    ));
}

export function Hero({ screen, scale: s }: { screen: Screen; scale: number }) {
  const welcome = screen === "welcome";
  const m = mascots[screen];
  return (
    <View
      style={{
        height: (welcome ? 522 : 368) * s,
        width: "100%",
        overflow: "hidden",
      }}
    >
      <Decoration screen={screen} scale={s} />
      {welcome && (
        <View
          style={{
            position: "absolute",
            left: 45 * s,
            top: 166 * s,
            width: 303 * s,
            height: 303 * s,
            borderRadius: 152 * s,
            borderWidth: 8 * s,
            borderColor: "#ccf1d9",
            backgroundColor: "#ecf7f0",
          }}
        />
      )}
      {!welcome && (
        <View
          style={{
            position: "absolute",
            top: 326 * s,
            height: 110 * s,
            width: "100%",
            borderTopLeftRadius: 50 * s,
            borderTopRightRadius: 50 * s,
            backgroundColor: background,
          }}
        />
      )}
      <View
        accessible
        accessibilityLabel="ÉticaDev"
        style={{
          marginTop: (welcome ? 72 : 58) * s,
          alignSelf: "center",
          flexDirection: "row",
          alignItems: "center",
          gap: 11 * s,
        }}
      >
        <Image
          source={require("../assets/book.png")}
          style={{ width: 40 * s, height: 40 * s }}
        />
        <Text
          style={{
            fontFamily: "Inter_700Bold",
            fontSize: 32 * s,
            color: "#17191b",
          }}
        >
          Ética<Text style={{ color: "#35c575" }}>Dev</Text>
        </Text>
      </View>
      <Image
        accessible
        accessibilityLabel="Tapi, mascota de ÉticaDev"
        source={m.source}
        resizeMode="cover"
        style={{
          position: "absolute",
          left: m.x * s,
          top: m.y * s,
          width: m.w * s,
          height: m.h * s,
        }}
      />
    </View>
  );
}
