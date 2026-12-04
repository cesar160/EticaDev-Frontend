import type { ReactNode } from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { RootScreenProps } from '../../navigation/types';
import { colors } from '../../theme';
import BottomTabBar, { type TabKey } from './BottomTabBar';
import KeyboardFormScrollView from '../common/KeyboardFormScrollView';

const destinations = { Inicio: 'AccountHome', Lecciones: 'Levels', Juegos: 'Games', Perfil: 'Profile' } as const;

export default function TabScreenLayout({ active, children }: { active: TabKey; children: ReactNode }) {
  const navigation = useNavigation<RootScreenProps<'AccountHome'>['navigation']>();
  return (
    <SafeAreaView style={styles.screen}>
      <KeyboardFormScrollView contentContainerStyle={styles.content}>
        {children}
      </KeyboardFormScrollView>
      <BottomTabBar active={active} onTab={tab => navigation.navigate(destinations[tab], undefined, { pop: true })} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { alignItems: 'center' },
});
