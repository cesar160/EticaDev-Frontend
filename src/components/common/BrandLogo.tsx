import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { colors, fontFamily } from '../../theme';

type Props = { scale?: number };

/** Logotipo medido del frame de Figma: libro abierto + "ÉticaDev". */
export default function BrandLogo({ scale = 1 }: Props) {
  const px = (n: number) => n * scale;
  return (
    <View style={styles.row} accessibilityLabel="ÉticaDev">
      <Svg
        width={px(36)}
        height={px(32)}
        viewBox="0 0 36 32"
        fill="none"
      >
        <Path
          d="M18 7C12 3.5 7 3.5 2 5.5V27C7 25 12 25 18 28.5V7Z"
          stroke={colors.ink}
          strokeWidth={2.4}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <Path
          d="M18 7C24 3.5 29 3.5 34 5.5V27C29 25 24 25 18 28.5V7Z"
          stroke={colors.ink}
          strokeWidth={2.4}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      </Svg>
      <View style={{ marginLeft: px(8) }}>
        <Text
          style={[
            styles.word,
            { fontSize: px(26), lineHeight: px(32) },
          ]}
        >
          <Text style={{ color: colors.ink }}>Ética</Text>
          <Text style={{ color: colors.green }}>Dev</Text>
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  word: {
    fontFamily: fontFamily.extrabold,
    letterSpacing: -0.5,
  },
});
