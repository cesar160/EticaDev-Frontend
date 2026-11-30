import { Image, StyleSheet, TouchableOpacity, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import BrandLogo from '../common/BrandLogo';
import { colors } from '../../theme';

export default function MobileHeader({ onBack }: { onBack: () => void }) {
  return <View style={styles.row}>
    <TouchableOpacity accessibilityRole="button" accessibilityLabel="Volver" onPress={onBack} style={styles.back}>
      <Svg width={20} height={20} viewBox="0 0 24 24" fill="none"><Path d="m14.5 5-7 7 7 7" stroke={colors.ink} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" /></Svg>
    </TouchableOpacity>
    <BrandLogo scale={0.9} />
    <Image source={require('../../../assets/avatar.png')} style={styles.avatar} />
  </View>;
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  back: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  avatar: { marginLeft: 'auto', width: 38, height: 38, borderRadius: 19 },
});
