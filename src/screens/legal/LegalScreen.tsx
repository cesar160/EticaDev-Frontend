import { useEffect, useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { currentDocument, type LegalDocument } from '../../api/account';
import { apiConfigured, errorMessage } from '../../api/httpClient';
import BrandLogo from '../../components/common/BrandLogo';

import { colors, fontFamily, frame } from '../../theme';
import type { RootScreenProps } from '../../navigation/types';
import UserAvatar from '../../components/common/UserAvatar';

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
  const doc = DOCS[type];
  const [remote, setRemote] = useState<LegalDocument[] | undefined>(route.params.documents);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    if (!apiConfigured || route.params.documents) return;
    let active = true;
    Promise.all([currentDocument('TERMS'), currentDocument('PRIVACY_NOTICE')])
      .then(docs => { if (active) setRemote(docs); })
      .catch(cause => { if (active) setLoadError(errorMessage(cause)); });
    return () => { active = false; };
  }, [apiConfigured, route.params.documents]);

  const published = remote?.find(item => item.type === type);
  const { width } = useWindowDimensions();
  const scale = Math.min(width, 490) / frame.referenceWidth;
  const px = (n: number) => n * scale;

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
      <View style={[styles.canvas, { width: px(390), minHeight: px(950) }]}>
        <TouchableOpacity accessibilityRole="button" accessibilityLabel="Volver" onPress={() => navigation.goBack()} style={[styles.back, { left: px(18), top: px(54), width: px(38), height: px(38), borderRadius: px(19) }]}>
          <Svg width={px(20)} height={px(20)} viewBox="0 0 24 24" fill="none"><Path d="m14.5 5-7 7 7 7" stroke={colors.ink} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" /></Svg>
        </TouchableOpacity>
        <View style={[styles.logo, { left: px(76), top: px(61) }]}><BrandLogo scale={scale} /></View>
        <UserAvatar style={{ position: 'absolute', right: px(18), top: px(55), width: px(38), height: px(40), borderRadius: px(19) }} />

        <Text style={[styles.kicker, { left: px(20), top: px(120), fontSize: px(11) }]}>{doc.kicker}</Text>
        <Text style={[styles.title, { left: px(20), top: px(146), width: px(350), fontSize: px(24), lineHeight: px(29) }]}>{published?.title ?? doc.title}</Text>
        <Text style={[styles.caption, { left: px(20), top: px(210), fontSize: px(14) }]}>{doc.subtitle}</Text>

        <View style={[styles.tabs, { left: px(14), top: px(248), width: px(362), height: px(46), borderRadius: px(12) }]}>
          <TouchableOpacity accessibilityRole="button" accessibilityState={{ selected: type === 'TERMS' }} onPress={() => navigation.setParams({ type: 'TERMS' })} style={[styles.tab, type === 'TERMS' && styles.tabActive, { width: px(175), height: px(38), borderRadius: px(10) }]}>
            <Text style={[styles.tabText, type === 'TERMS' && styles.tabTextActive, { fontSize: px(14) }]}>Términos</Text>
          </TouchableOpacity>
          <TouchableOpacity accessibilityRole="button" accessibilityState={{ selected: type === 'PRIVACY_NOTICE' }} onPress={() => navigation.setParams({ type: 'PRIVACY_NOTICE' })} style={[styles.tab, type === 'PRIVACY_NOTICE' && styles.tabActive, { width: px(175), height: px(38), borderRadius: px(10) }]}>
            <Text style={[styles.tabText, type === 'PRIVACY_NOTICE' && styles.tabTextActive, { fontSize: px(14) }]}>Privacidad</Text>
          </TouchableOpacity>
        </View>

        <View style={{ marginTop: px(312), marginHorizontal: px(16), gap: 12, paddingBottom: 28 }}>
          <Text style={styles.metaText}>
            {published
              ? `Versión ${published.version}${published.estado && published.estado !== 'PUBLICADO' ? ` · ${published.estado}` : ''}`
              : `Borrador de muestra · ${doc.version}`}
          </Text>
          {!!published?.avisoAcademico && <Text style={styles.paragraph}>{published.avisoAcademico}</Text>}
          {!published && !apiConfigured && <Text style={styles.paragraph}>Texto de muestra. Configura EXPO_PUBLIC_API_URL para leer la versión publicada.</Text>}
          {!!loadError && <Text accessibilityRole="alert" style={styles.paragraph}>{loadError}</Text>}
          <View style={{ backgroundColor: colors.surface, padding: 20, borderRadius: 20, gap: 12 }}>
            {published ? <Text style={styles.paragraph}>{published.content}</Text> : <>
              <Text style={styles.subheading}>{doc.introTitle}</Text>
              <Text style={styles.paragraph}>{doc.intro}</Text>
              {doc.sections.map(section => <View key={section.title} style={{ gap: 6 }}>
                <Text style={styles.subheading}>{section.title}</Text>
                <Text style={styles.paragraph}>{section.body}</Text>
              </View>)}
            </>}
          </View>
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
  metaText: { color: colors.greenDeep, fontFamily: fontFamily.semibold },
  subheading: { color: colors.ink, fontFamily: fontFamily.bold, fontSize: 16 },
  paragraph: { color: colors.inkMuted, fontFamily: fontFamily.regular, lineHeight: 22 },
});
