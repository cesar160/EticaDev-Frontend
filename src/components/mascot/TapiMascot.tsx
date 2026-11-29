import React from 'react';
import { Image, type ImageStyle, type StyleProp } from 'react-native';
import { TAPI_IMAGES, type TapiMood } from './tapiAssets';

type Props = { mood: TapiMood; size?: number; label?: string; style?: StyleProp<ImageStyle> };

export default function TapiMascot({ mood, size = 200, label, style }: Props) {
  return (
    <Image
      source={TAPI_IMAGES[mood]}
      style={[{ width: size, height: size }, style]}
      resizeMode="contain"
      accessible={Boolean(label)}
      accessibilityLabel={label}
      importantForAccessibility={label ? 'yes' : 'no'}
    />
  );
}

// En Home, energía es la respuesta REAL de Spring Boot:
// const mood = tapiForEnergy(energy.available);
// <TapiMascot mood={mood} size={116} label={`Tapi representa ${energy.available} de 4 energías`} />
