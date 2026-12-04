import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { RootScreenProps } from '../../navigation/types';
import { colors } from '../../theme';
import BottomTabBar, { type TabKey } from './BottomTabBar';
import KeyboardFormScrollView from '../common/KeyboardFormScrollView';

const destinations = { Inicio: 'AccountHome', Lecciones: 'Levels', Juegos: 'Games', Perfil: 'Profile' } as const;

export default function TabScreenLayout({ active, children }: { active: TabKey; children: ReactNode }) {
  const navigation = useNavigation<RootScreenProps<'AccountHome'>['navigation']>();
  const insets = useSafeAreaInsets();
  return (
    <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']}>
      <KeyboardFormScrollView contentContainerStyle={styles.content}>
        {children}
      </KeyboardFormScrollView>
      <View style={[styles.bottom, { paddingBottom: insets.bottom }]}>
        <BottomTabBar active={active} onTab={tab => navigation.navigate(destinations[tab], undefined, { pop: true })} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { alignItems: 'center' },
  bottom: { backgroundColor: colors.surface },
});
