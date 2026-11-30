import { ScrollView, StyleSheet, Text, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import BrandLogo from '../../components/common/BrandLogo';
import PrimaryButton from '../../components/common/PrimaryButton';
import TapiMascot from '../../components/mascot/TapiMascot';
import { colors, fontFamily } from '../../theme';
import { frame, typography } from '../../theme';
import type { RootScreenProps } from '../../navigation/types';

/** Frame de bienvenida de Figma (393x852). Todas las medidas se escalan desde ese canvas. */
export default function WelcomeScreen() {
  const { width, height } = useWindowDimensions();
  const navigation = useNavigation<RootScreenProps<'Welcome'>['navigation']>();
  const scale = Math.min(width, 490) / frame.referenceWidth;
  const px = (n: number) => n * scale;
  const canvasWidth = px(frame.referenceWidth);
  const canvasHeight = px(852);

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
      <View style={[styles.canvas, { width: canvasWidth, height: canvasHeight }]}>
        <View
          style={[
            styles.blob,
            {
              width: px(126),
              height: px(126),
              borderRadius: px(63),
              right: px(-63),
              top: px(-38),
              backgroundColor: colors.green,
            },
          ]}
        />
        <View
          style={[
            styles.blob,
            {
              width: px(190),
              height: px(190),
              borderRadius: px(95),
              left: px(-105),
              bottom: px(-70),
              borderWidth: px(8),
              borderColor: colors.mint,
              backgroundColor: colors.mintTint,
            },
          ]}
        />
        <View
          style={[
            styles.blob,
            {
              width: px(128),
              height: px(128),
              borderRadius: px(64),
              left: px(-84),
              bottom: px(-37),
              backgroundColor: colors.green,
            },
          ]}
        />

        <View style={[styles.logoRow, { top: px(76) }]}>
          <BrandLogo scale={scale} />
        </View>

        <View
          style={[
            styles.medallion,
            {
              width: px(300),
              height: px(300),
              left: px(46.5),
              top: px(166),
              borderRadius: px(150),
              borderWidth: px(7),
              backgroundColor: colors.mintTint,
            },
          ]
        }
        >
          <TapiMascot
            mood="saludando"
            size={px(250)}
            style={{ position: 'absolute', left: px(25), top: px(44) }}
            label="Tapi saluda al usuario"
          />
        </View>

        <View style={[styles.textBlock, { top: px(540) }]}>
          <Text
            accessibilityRole="header"
            style={[
              styles.title,
              { fontSize: px(typography.size.display + 4), lineHeight: px(48) },
            ]}
          >
            Hola, soy tapi
          </Text>
        </View>

        <View style={[styles.textBlock, { top: px(596), width: px(330) }]}>
          <Text
            style={[
              styles.subtitle,
              { fontSize: px(typography.size.body), lineHeight: px(22) },
            ]}
          >
            {'Seré tu mascota de aprendizaje\nsobre código de ética.'}
          </Text>
        </View>

        <View
          style={[
            styles.buttonWrap,
            { top: px(689), left: px(62.5) },
          ]}
        >
          <PrimaryButton
            label="Continuar"
            width={px(268)}
            height={px(56)}
            fontSize={px(20)}
            onPress={() => navigation.navigate('Login')}
          />
        </View>
        <TouchableOpacity accessibilityRole="button" onPress={() => navigation.navigate('Home')}
          style={{ position: 'absolute', top: px(754), left: 0, right: 0, minHeight: 44, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: colors.greenDeep, fontFamily: fontFamily.semibold }}>Explorar demo sin cuenta</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.background },
  scrollContent: { alignItems: 'center' },
  canvas: { backgroundColor: colors.background, overflow: 'hidden' },
  blob: { position: 'absolute' },
  logoRow: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  medallion: { position: 'absolute', borderColor: colors.mint, overflow: 'hidden' },
  textBlock: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  title: {
    color: colors.navy,
    fontFamily: fontFamily.extrabold,
    textAlign: 'center',
    letterSpacing: -0.8,
  },
  subtitle: {
    color: colors.slate,
    fontFamily: fontFamily.regular,
    textAlign: 'center',
  },
  buttonWrap: { position: 'absolute' },
});
