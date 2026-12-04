import { useContext, useRef, useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  type TextInputInstance,
  type TextInputProps,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { colors, fontFamily } from '../../theme';
import { FormFieldVisibility } from './KeyboardFormScrollView';

export type TextFieldIcon = 'mail' | 'lock' | 'person';

type Props = {
  label: string;
  placeholder: string;
  icon: TextFieldIcon;
  secure?: boolean;
  value: string;
  onChangeText: (value: string) => void;
  width: number | '100%';
  height: number;
  keyboardType?: TextInputProps['keyboardType'];
  labelFontSize?: number;
  inputFontSize?: number;
};

function FieldIcon({ name, size }: { name: TextFieldIcon; size: number }) {
  const stroke = colors.inkMuted;
  if (name === 'mail') {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path
          d="M3 6.5A1.5 1.5 0 0 1 4.5 5h15A1.5 1.5 0 0 1 21 6.5v11a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5v-11Z"
          stroke={stroke}
          strokeWidth={1.7}
        />
        <Path d="m3.8 6.5 8.2 6 8.2-6" stroke={stroke} strokeWidth={1.7} strokeLinecap="round" />
      </Svg>
    );
  }
  if (name === 'person') {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" stroke={stroke} strokeWidth={1.7} />
        <Path
          d="M4.5 21a7.5 7.5 0 0 1 15 0"
          stroke={stroke}
          strokeWidth={1.7}
          strokeLinecap="round"
        />
      </Svg>
    );
  }
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M6.5 10V7.5a5.5 5.5 0 0 1 11 0V10"
        stroke={stroke}
        strokeWidth={1.7}
        strokeLinecap="round"
      />
      <Path
        d="M4.5 10h15a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 19.5 21h-15A1.5 1.5 0 0 1 3 19.5v-8A1.5 1.5 0 0 1 4.5 10Z"
        stroke={stroke}
        strokeWidth={1.7}
      />
    </Svg>
  );
}

/** Campo del formulario de Figma: etiqueta, píldora con borde gris, icono y ojo para contraseña. */
export default function TextField({
  label,
  placeholder,
  icon,
  secure = false,
  value,
  onChangeText,
  width,
  height,
  keyboardType,
  labelFontSize = 14,
  inputFontSize = 15,
}: Props) {
  const [hidden, setHidden] = useState(secure);
  const input = useRef<TextInputInstance>(null);
  const reveal = useContext(FormFieldVisibility);
  const inputProps: TextInputProps = {
    value,
    onChangeText,
    placeholder,
    placeholderTextColor: colors.inkMuted,
    secureTextEntry: hidden,
    keyboardType: keyboardType ?? (icon === 'mail' ? 'email-address' : 'default'),
    autoCorrect: icon === 'person' && !keyboardType,
    autoCapitalize: 'none',
    accessibilityLabel: label,
  };

  return (
    <View style={{ width }}>
      <Text style={[styles.label, { fontSize: labelFontSize }]}>{label}</Text>
      <View style={[styles.inputRow, { width, height, borderRadius: height / 2 }]}>
        <View style={styles.icon}>
          <FieldIcon name={icon} size={height * 0.38} />
        </View>
        <TextInput ref={input} onFocus={() => reveal(input.current)} style={[styles.input, { fontSize: inputFontSize }]} {...inputProps} />
        {secure && (
          <TouchableOpacity
            onPress={() => setHidden((h) => !h)}
            accessibilityRole="button"
            accessibilityLabel={hidden ? 'Mostrar contraseña' : 'Ocultar contraseña'}
            hitSlop={8}
            style={styles.icon}
          >
            <Svg width={height * 0.38} height={height * 0.38} viewBox="0 0 24 24" fill="none">
              <Path
                d="M2 12s3.8-6 10-6 10 6 10 6-3.8 6-10 6S2 12 2 12Z"
                stroke={colors.inkMuted}
                strokeWidth={1.7}
              />
              <Path d="M14.5 12a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z" stroke={colors.inkMuted} strokeWidth={1.7} />
            </Svg>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    color: colors.navySoft,
    fontFamily: fontFamily.semibold,
    marginBottom: 9,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    paddingHorizontal: 18,
    gap: 12,
  },
  icon: { width: 22, alignItems: 'center', justifyContent: 'center' },
  input: {
    minWidth: 0,
    flex: 1,
    color: colors.ink,
    fontFamily: fontFamily.regular,
    paddingVertical: 0,
  },
});
