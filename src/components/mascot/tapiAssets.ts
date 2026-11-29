// ÉticaDev · Registro estático de expresiones de Tapi (Expo/React Native)
// Copia assets/png/512/* dentro de: <raíz-proyecto>/assets/tapi/
// Coloca este archivo en: src/components/mascot/tapiAssets.ts
import type { ImageSourcePropType } from 'react-native';

import type { TapiMood } from './tapiLogic';
export type { TapiMood } from './tapiLogic';

export const TAPI_IMAGES: Record<TapiMood, ImageSourcePropType> = {
  neutro: require('../../../assets/tapi/tapi_neutro.png'),
  saludando: require('../../../assets/tapi/tapi_saludando.png'),
  explicando: require('../../../assets/tapi/tapi_explicando.png'),
  feliz: require('../../../assets/tapi/tapi_feliz.png'),
  pensando: require('../../../assets/tapi/tapi_pensando.png'),
  animo: require('../../../assets/tapi/tapi_animo.png'),
  cansado: require('../../../assets/tapi/tapi_cansado.png'),
  durmiendo: require('../../../assets/tapi/tapi_durmiendo.png'),
  logro: require('../../../assets/tapi/tapi_logro.png'),
  insignia: require('../../../assets/tapi/tapi_insignia.png'),
  bloqueado: require('../../../assets/tapi/tapi_bloqueado.png'),
  sin_conexion: require('../../../assets/tapi/tapi_sin_conexion.png'),
};

/** Si el valor es desconocido, no lo sustituyas por una energía inventada. */
export { tapiForEnergy } from './tapiLogic';
