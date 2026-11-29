import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { colors, fontFamily } from '../../theme';

export type TabKey = 'Inicio' | 'Lecciones' | 'Juegos' | 'Perfil';

const TABS: TabKey[] = ['Inicio', 'Lecciones', 'Juegos', 'Perfil'];

function TabIcon({ name, active }: { name: TabKey; active: boolean }) {
  const stroke = active ? colors.surface : colors.inkMuted;
  const size = 22;
  if (name === 'Inicio') {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path d="M3 11 12 3l9 8v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1v-9Z" stroke={stroke} strokeWidth={1.8} strokeLinejoin="round" />
      </Svg>
    );
  }
  if (name === 'Lecciones') {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path d="M12 6C9 3.8 6 3.8 3 5v14c3-1.2 6-1.2 9 1 3-2.2 6-2.2 9-1V5c-3-1.2-6-1.2-9 1Z" stroke={stroke} strokeWidth={1.7} strokeLinejoin="round" />
        <Path d="M12 6v14" stroke={stroke} strokeWidth={1.7} />
      </Svg>
    );
  }
  if (name === 'Juegos') {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Rect x="2.5" y="7" width="19" height="11" rx="5" stroke={stroke} strokeWidth={1.7} />
        <Path d="M7 10v4M5 12h4M15.5 11.5h.01M18 13.5h.01" stroke={stroke} strokeWidth={1.8} strokeLinecap="round" />
      </Svg>
    );
  }
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" stroke={stroke} strokeWidth={1.7} />
      <Path d="M4.5 21a7.5 7.5 0 0 1 15 0" stroke={stroke} strokeWidth={1.7} strokeLinecap="round" />
    </Svg>
  );
}

/** Barra inferior del Home: pestaña activa en círculo negro, como en Figma. */
export default function BottomTabBar({
  active,
  onTab,
}: {
  active: TabKey;
  onTab: (tab: TabKey) => void;
}) {
  return (
    <View style={styles.bar}>
      {TABS.map((tab) => {
        const isActive = tab === active;
        return (
          <TouchableOpacity
            key={tab}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
            accessibilityLabel={tab}
            onPress={() => onTab(tab)}
            style={styles.tab}
          >
            <View style={[styles.iconWrap, isActive && styles.activeCircle]}>
              <TabIcon name={tab} active={isActive} />
            </View>
            <Text style={[styles.label, isActive && styles.activeLabel]}>{tab}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    height: 75,
    backgroundColor: colors.surface,
    flexDirection: 'row',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'flex-start', paddingTop: 11 },
  iconWrap: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  activeCircle: { backgroundColor: colors.ink, borderRadius: 24 },
  label: { marginTop: 2, color: colors.inkMuted, fontFamily: fontFamily.regular, fontSize: 11 },
  activeLabel: { color: colors.ink, fontFamily: fontFamily.semibold },
});
