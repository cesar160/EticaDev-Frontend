import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useNavigation } from '@react-navigation/native';
import BrandLogo from '../../components/common/BrandLogo';
import BottomTabBar from '../../components/layout/BottomTabBar';
import { colors, fontFamily, frame } from '../../theme';
import type { RootScreenProps } from '../../navigation/types';

const DOCS = {
  TERMS: {
    kicker: 'INFORMACIÓN LEGAL', title: 'Términos y condiciones',
    subtitle: 'Las reglas para aprender con ÉticaDev.',
    version: 'VERSIÓN 1.1', date: '30 OCT 2026',
    introTitle: 'Aprender con claridad',
    intro: 'ÉticaDev es una herramienta educativa gratuita para conocer principios éticos y legales de la tecnología.',
    sections: [
      { title: 'Uso educativo', body: 'El contenido de ÉticaDev se ofrece con fines de aprendizaje. No constituye asesoría jurídica ni sustituye la orientación de profesionales.' },
      { title: 'Tu cuenta', body: 'Para utilizar las funciones de progreso debes crear una cuenta. Está previsto que el servicio sea utilizado por personas de 18 años o más.' },
      { title: 'Licencia de uso', body: 'Puedes utilizar la aplicación para fines personales y académicos conforme a una licencia limitada, no exclusiva e intransferible.' },
    ],
  },
  PRIVACY_NOTICE: {
    kicker: 'INFORMACIÓN LEGAL', title: 'Aviso de privacidad',
    subtitle: 'Cómo cuidamos la información de tu cuenta.',
    version: 'VERSIÓN 1.0', date: '2026',
    introTitle: 'Tus datos, con propósito',
    intro: 'ÉticaDev utiliza información limitada para gestionar tu cuenta y conservar tus avances. No contempla publicidad ni venta de datos.',
    sections: [
      { title: 'Quién trata tus datos', body: 'ÉticaDev es un proyecto académico desarrollado por un equipo de estudiantes. Los datos del responsable y los canales oficiales deberán confirmarse antes del lanzamiento.' },
      { title: 'Qué información se recopila', body: 'Nombre, edad declarada, correo electrónico y contraseña protegida mediante hash. También se guarda tu progreso educativo, XP, insignias y resultados de actividades.' },
      { title: 'Para qué utilizamos tus datos', body: 'Para crear y proteger tu cuenta, verificar tu acceso, administrar lecciones y mantener los resultados, recompensas y avances obtenidos.' },
    ],
  },
};

/** Términos y aviso de privacidad, según los frames editoriales de Figma (390x950). */
export default function LegalScreen({ route, navigation }: RootScreenProps<'Legal'>) {
  const type = route.params?.type ?? 'TERMS';
  const otherType: 'TERMS' | 'PRIVACY_NOTICE' = type === 'TERMS' ? 'PRIVACY_NOTICE' : 'TERMS';
  const doc = DOCS[type];
  const { width } = useWindowDimensions();
  const scale = Math.min(width, 490) / frame.referenceWidth;
  const px = (n: number) => n * scale;

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
      <View style={[styles.canvas, { width: px(390), height: px(950) }]}>
        <TouchableOpacity accessibilityRole="button" accessibilityLabel="Volver" onPress={() => navigation.goBack()} style={[styles.back, { left: px(18), top: px(54), width: px(38), height: px(38), borderRadius: px(19) }]}>
          <Svg width={px(20)} height={px(20)} viewBox="0 0 24 24" fill="none"><Path d="m14.5 5-7 7 7 7" stroke={colors.ink} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" /></Svg>
        </TouchableOpacity>
        <View style={[styles.logo, { left: px(76), top: px(61) }]}><BrandLogo scale={scale} /></View>
        <Image source={require('../../../assets/avatar.png')} style={{ position: 'absolute', right: px(18), top: px(55), width: px(38), height: px(40), borderRadius: px(19) }} />

        <Text style={[styles.kicker, { left: px(20), top: px(120), fontSize: px(11) }]}>{doc.kicker}</Text>
        <Text style={[styles.title, { left: px(20), top: px(146), width: px(350), fontSize: px(24), lineHeight: px(29) }]}>{doc.title}</Text>
        <Text style={[styles.caption, { left: px(20), top: px(210), fontSize: px(14) }]}>{doc.subtitle}</Text>

        <View style={[styles.tabs, { left: px(14), top: px(248), width: px(362), height: px(46), borderRadius: px(12) }]}>
          <TouchableOpacity accessibilityRole="button" onPress={() => navigation.navigate('Legal', { type: otherType })} style={[styles.tab, type === 'TERMS' && styles.tabActive, { width: px(175), height: px(38), borderRadius: px(10) }]}>
            <Text style={[styles.tabText, type === 'TERMS' && styles.tabTextActive, { fontSize: px(14) }]}>Términos</Text>
          </TouchableOpacity>
          <TouchableOpacity accessibilityRole="button" onPress={() => navigation.navigate('Legal', { type: otherType })} style={[styles.tab, type === 'PRIVACY_NOTICE' && styles.tabActive, { width: px(175), height: px(38), borderRadius: px(10) }]}>
            <Text style={[styles.tabText, type === 'PRIVACY_NOTICE' && styles.tabTextActive, { fontSize: px(14) }]}>Privacidad</Text>
          </TouchableOpacity>
        </View>

        <View style={[styles.meta, { left: px(20), top: px(312), right: px(20) }]}>
          <Text style={[styles.kicker, { fontSize: px(11) }]}>{doc.version}</Text>
          <Text style={[styles.caption, { fontSize: px(11) }]}>· {doc.date}</Text>
          <Text style={[styles.caption, { fontSize: px(11) }]}>BORRADOR</Text>
        </View>

        <View style={[styles.card, { left: px(14), top: px(348), width: px(362), height: px(560), borderRadius: px(20) }]}>
          <View style={{ position: 'absolute', left: px(16), top: px(20), width: px(32), height: px(32), borderRadius: px(10), backgroundColor: '#EBF8F2', alignItems: 'center', justifyContent: 'center' }}>
            <Svg width={px(18)} height={px(18)} viewBox="0 0 24 24" fill="none"><Path d="M12 6C9 3.8 6 3.8 3 5v14c3-1.2 6-1.2 9 1 3-2.2 6-2.2 9-1V5c-3-1.2-6-1.2-9 1Z" stroke={colors.greenDeep} strokeWidth={1.7} strokeLinejoin="round" /></Svg>
          </View>
          <Text style={[styles.sectionTitle, { left: px(58), top: px(22), fontSize: px(15) }]}>{doc.introTitle}</Text>
          <Text style={[styles.body, { left: px(16), top: px(64), width: px(328), fontSize: px(13), lineHeight: px(19) }]}>{doc.intro}</Text>
          {doc.sections.map((section, i) => (
            <View key={section.title}>
              <Text style={[styles.num, { left: px(16), top: px(140 + i * 138), fontSize: px(13) }]}>0{i + 1}</Text>
              <Text style={[styles.sectionTitle, { left: px(58), top: px(138 + i * 138), fontSize: px(15) }]}>{section.title}</Text>
              <Text style={[styles.body, { left: px(58), top: px(168 + i * 138), width: px(286), fontSize: px(13), lineHeight: px(19) }]}>{section.body}</Text>
            </View>
          ))}
        </View>

        <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0 }}>
          <BottomTabBar active="Perfil" onTab={() => undefined} />
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.background },
  scrollContent: { alignItems: 'center' },
  canvas: { backgroundColor: colors.background, overflow: 'hidden' },
  back: { position: 'absolute', backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  logo: { position: 'absolute' },
  kicker: { position: 'absolute', color: colors.greenDeep, fontFamily: fontFamily.bold },
  title: { position: 'absolute', color: colors.ink, fontFamily: fontFamily.extrabold },
  caption: { position: 'absolute', color: colors.inkMuted, fontFamily: fontFamily.regular },
  tabs: { position: 'absolute', backgroundColor: colors.border, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', padding: 4 },
  tab: { alignItems: 'center', justifyContent: 'center' },
  tabActive: { backgroundColor: colors.ink },
  tabText: { color: colors.inkMuted, fontFamily: fontFamily.semibold },
  tabTextActive: { color: colors.surface },
  meta: { position: 'absolute', flexDirection: 'row', justifyContent: 'space-between' },
  card: { position: 'absolute', backgroundColor: colors.surface },
  sectionTitle: { position: 'absolute', color: colors.ink, fontFamily: fontFamily.bold },
  num: { position: 'absolute', color: colors.greenDeep, fontFamily: fontFamily.bold },
  body: { position: 'absolute', color: colors.inkMuted, fontFamily: fontFamily.regular },
});
