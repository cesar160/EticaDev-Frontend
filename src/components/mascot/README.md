# Integración de Tapi en React Native

Este ejemplo de importación supone un archivo ubicado en `src/screens/home/AccountHomeScreen.tsx`. Estos archivos son ejemplos iniciales a copiar a `src/components/mascot/`, **no código ya aplicado a GitHub**. Los PNG van en `assets/tapi/`. Para que funcionen las importaciones `require('../../../assets/tapi/...')` ambos deben estar exactamente en esas rutas.

```tsx
import TapiMascot from '../../components/mascot/TapiMascot';
import { tapiForEnergy } from '../../components/mascot/tapiLogic';

// Después de cargar energiaDesdeApi (respuesta real del backend):
<TapiMascot mood={tapiForEnergy(energiaDesdeApi.available)} size={112} label={`Tapi. Energía: ${energiaDesdeApi.available} de 4`} />
```

No asumir que el campo de la respuesta de Spring Boot se llama `available` hasta confirmarlo en `openapi.yaml`: adaptar el DTO y la ruta de lectura al contrato real. Evitar falsos resultados locales. Para resultados mostrar `logro` o `animo` solo cuando la API confirme la evaluación. No reemplazar la mascota de acceso que ya existe sin validar en Figma.
