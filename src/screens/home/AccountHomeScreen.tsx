import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import BrandLogo from '../../components/common/BrandLogo';
import PrimaryButton from '../../components/common/PrimaryButton';
import { logout } from '../../api/account';
import { readHome, type HomeSummary } from '../../api/content';
import { ApiError, clearSession, errorMessage } from '../../api/httpClient';
import type { RootScreenProps } from '../../navigation/types';
import { colors, fontFamily } from '../../theme';

export default function AccountHomeScreen({ navigation }: RootScreenProps<'AccountHome'>) {
  const [home, setHome] = useState<HomeSummary>();
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    let active = true;
    setError('');
    readHome().then(data => {
      if (active) setHome(data);
    }).catch(cause => {
      if (!active) return;
      if (cause instanceof ApiError && cause.status === 401) {
        void clearSession();
        navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
      } else setError(errorMessage(cause));
    });
    return () => { active = false; };
  }, [attempt, navigation]);

  async function signOut() {
    setLeaving(true);
    try {
      await logout();
    } catch (cause) {
      if (!(cause instanceof ApiError && cause.status === 401)) {
        setError(errorMessage(cause));
        setLeaving(false);
        return;
      }
    }
    await clearSession();
    navigation.reset({ index: 0, routes: [{ name: 'Welcome' }] });
  }

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <BrandLogo scale={1} />
        <Text style={styles.heading}>{home ? 'Hola, ' + home.user.name : 'Mi aprendizaje'}</Text>
        {!home && !error && <Text>Cargando tu progreso…</Text>}
        {home && (
          <View style={styles.card}>
            <Text style={styles.title}>{home.xp.totalXp} XP</Text>
            <Text>{home.xp.lessonsCompleted} lecciones completadas</Text>
            <Text>Energía disponible · {home.energy.current}/{home.energy.maximum}</Text>
            <Text style={styles.title}>Siguiente lección</Text>
            <Text>{home.nextLesson?.title ?? 'Sin lecciones pendientes'}</Text>
            <Text style={styles.title}>Últimas insignias</Text>
            {home.recentBadges.length ? home.recentBadges.map(b => <Text key={b.id}>{b.name}</Text>) : <Text>Aún no has obtenido insignias.</Text>}
          </View>
        )}
        {!!error && <Text accessibilityRole="alert">{error}</Text>}
        {!!error && !home && <PrimaryButton label="Reintentar" width={220} height={48} onPress={() => setAttempt(n => n + 1)} />}
        <PrimaryButton label="Cerrar sesión" width={220} height={48} disabled={leaving} onPress={signOut} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 24, gap: 22 },
  heading: { fontFamily: fontFamily.extrabold, color: colors.ink, fontSize: 28 },
  title: { fontFamily: fontFamily.bold, color: colors.navy, fontSize: 18 },
  card: { backgroundColor: colors.surface, padding: 20, gap: 12, borderRadius: 20 },
});
